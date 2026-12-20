import { readFile } from 'node:fs/promises';
import type { PuzzleConfig } from '#lib/config.ts';
import { dayNumber } from '#lib/day.ts';
import { memoize } from '#lib/server/memoize.ts';
import { ChainPuzzle } from '#lib/server/puzzles/chain.ts';
import { GuessPuzzle, hint, type GuessDef, type Judgement } from '#lib/server/puzzles/guess.ts';
import { OrderPuzzle } from '#lib/server/puzzles/order.ts';
import { imagePath, type ImageRequest } from '#lib/server/puzzles/puzzle.ts';
import { PyRandom } from '#lib/server/random.ts';
import { cycle, nth, seed } from '#lib/server/schedule.ts';
import { sign, verify } from '#lib/server/sign.ts';
import { binasDir, pool, tables, tiles, type Table } from './book.ts';
import config from './config.ts';

const TILE_SHARES = [0.12, 0.24, 0.38, 0.52, 0.66, 0.8];
const INKED = 0.015;
const TILE = /^(\d+|full)\.webp$/;
const FULL = 'full.webp';

const TITLE_AFTER = 5;
const SUBJECT_AFTER = 3;
const PAGE_AFTER = 5;

const ROW_SIZE = 6;

const SUBJECTS: Record<string, string> = {
	algemeen: 'Algemeen',
	natuurkunde: 'Natuurkunde',
	scheikunde: 'Scheikunde',
	biologie: 'Biologie',
	wiskunde: 'Wiskunde'
};

const puzzleOf = (key: string) => config.puzzles.find((p) => p.key === key)!;

function cut(): Table[] {
	const list = pool();
	if (!list.length) throw new Error(`binasdle: no tiles in ${binasDir('manifest.json')}`);
	return list;
}

async function webp(table: Table, name: string, cache: string): Promise<Response | null> {
	try {
		return new Response(await readFile(binasDir(table.id, name)), {
			headers: {
				'content-type': 'image/webp',
				'cache-control': cache,
				'x-content-type-options': 'nosniff'
			}
		});
	} catch {
		return null;
	}
}

const schedule = memoize((...parts: string[]) => cycle(cut(), seed('binasdle', ...parts)), {
	key: (...parts) => parts.join(':')
});

const answers = memoize(
	(date: string) => {
		const number = dayNumber(date);
		const tegels = nth(schedule(), number);
		const titels = schedule('titel');
		const titel = titels.map((_, i) => nth(titels, number + i)).find((t) => t !== tegels)!;
		return { tegels, titel };
	},
	{ limit: 32 }
);

const tileKey = (table: Table, date: string) => `${date}:${table.id}`;

const tileOrder = memoize(
	(table: Table, date: string): number[] => {
		const { ink } = tiles()[table.id];
		const random = new PyRandom(seed('binasdle', tileKey(table, date)));
		const all = ink.map((_, i) => i);
		return [
			...random.shuffle(all.filter((i) => ink[i] >= INKED)),
			...random.shuffle(all.filter((i) => ink[i] < INKED))
		];
	},
	{ key: tileKey, limit: 64 }
);

const secret = () => seed('binasdle', 'tiles');

function signedPath(puzzle: PuzzleConfig, date: string, name: string): string {
	return `${imagePath(puzzle.key, date, name)}?t=${sign(secret(), puzzle.id, date, name)}`;
}

function signedImage(puzzle: PuzzleConfig, table: Table, request: ImageRequest) {
	if (!TILE.test(request.name)) return null;
	if (!verify(secret(), request.token, puzzle.id, request.date, request.name)) return null;
	return webp(table, request.name, 'private, max-age=86400');
}

function tilesHint(puzzle: PuzzleConfig, table: Table, date: string, wrong: number) {
	const { width, height, cols, rows, ink } = tiles()[table.id];
	const share = TILE_SHARES[Math.min(wrong, TILE_SHARES.length - 1)];
	return hint.custom('binas-tiles', {
		width,
		height,
		cols,
		rows,
		label: 'Een stuk uit de Binas',
		tiles: tileOrder(table, date)
			.slice(0, Math.ceil(ink.length * share))
			.map((i) => ({ i, src: signedPath(puzzle, date, `${i}.webp`) }))
	});
}

function revealHint(puzzle: PuzzleConfig, table: Table, date: string) {
	const { width, height } = tiles()[table.id];
	return hint.custom('binas-reveal', {
		id: table.id,
		path: table.path.join(', '),
		title: table.title,
		src: signedPath(puzzle, date, FULL),
		width,
		height,
		href: `https://binas.school.gijs6.nl/#${table.id}`
	});
}

function judge(guess: Table, answer: Table): Judgement {
	return {
		outcome: guess.main === answer.main ? 'partial' : 'miss',
		feedback: [{ kind: 'direction', up: answer.index > guess.index }]
	};
}

function codePuzzle(
	key: 'tegels' | 'titel',
	def: Pick<GuessDef<Table>, 'hero' | 'hints' | 'shown'>
): GuessPuzzle<Table> {
	const puzzle = puzzleOf(key);
	return new GuessPuzzle(config, puzzle, {
		entries: tables,
		answer: (date) => answers(date)[key],
		value: (t) => t.id,
		label: (t) => t.full,
		answerLabel: (t) => `${t.id} ${t.full}`,
		normalize: (value) => value.replace(/\s+/g, '').toUpperCase(),
		input: 'code',
		judge,
		reveal: (table, stage) => [revealHint(puzzle, table, stage.date)],
		emoji: { partial: '🟨' },
		image: (table, request) => signedImage(puzzle, table, request),
		...def
	});
}

const tegels = codePuzzle('tegels', {
	hero: (table, stage) => tilesHint(puzzleOf('tegels'), table, stage.date, stage.wrong),
	hints: (table) => [hint.fact('Titel', table.full)],
	shown: (wrong) => (wrong >= TITLE_AFTER ? 1 : 0)
});

const titel = codePuzzle('titel', {
	hero: (table) => hint.custom('binas-title', { path: table.path.join(', '), title: table.title }),
	hints: (table) => [
		hint.fact('Vak', table.subject && SUBJECTS[table.subject]),
		hint.fact('Pagina', table.page)
	],
	shown: (wrong) => (wrong >= PAGE_AFTER ? 2 : wrong >= SUBJECT_AFTER ? 1 : 0)
});

const chapters = memoize(() => Map.groupBy(cut(), (table) => table.main));

const row = memoize(
	(date: string): Table[] => {
		const random = new PyRandom(seed('binasdle', 'volgorde', date));
		return random
			.shuffle([...chapters().values()])
			.slice(0, ROW_SIZE)
			.map((chapter) => random.shuffle([...chapter])[0])
			.sort((a, b) => a.index - b.index);
	},
	{ limit: 32 }
);

const preview = (table: Table, dev: boolean) =>
	webp(table, FULL, dev ? 'no-store' : 'private, max-age=86400');

const volgorde = new OrderPuzzle(config, puzzleOf('volgorde'), {
	items: row,
	title: (t) => t.full,
	code: (t) => t.id,
	image: preview
});

const rank = memoize(() => new Map(cut().map((table, i) => [table, i])));

const eerder = new ChainPuzzle(config, puzzleOf('eerder'), {
	seed: () => seed('binasdle', 'eerder'),
	get entries() {
		return cut();
	},
	distance: (a, b) => Math.abs(rank().get(a)! - rank().get(b)!),
	goal: (step, random) => Math.max(1, (cut().length / 2) * random.random() ** (1 + step / 6)),
	sample: Infinity,
	name: (t) => t.full,
	value: (t) => t.index + 100,
	label: (t) => t.id,
	image: preview
});

export default [tegels, titel, volgorde, eerder];
