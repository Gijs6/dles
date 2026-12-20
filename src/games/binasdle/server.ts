import { readFile } from 'node:fs/promises';
import { dayNumber } from '#lib/day.ts';
import { memoize } from '#lib/server/memoize.ts';
import { GuessPuzzle, hint } from '#lib/server/puzzles/guess.ts';
import { imagePath, Unavailable, type ImageRequest } from '#lib/server/puzzles/puzzle.ts';
import { PyRandom } from '#lib/server/random.ts';
import { cycle, nth, seed } from '#lib/server/schedule.ts';
import { sign, verify } from '#lib/server/sign.ts';
import { binasDir, pool, tables, tiles, type Table } from './book.ts';
import config from './config.ts';

const puzzle = config.puzzles[0];
const SHOWN = [0.12, 0.24, 0.38, 0.52, 0.66, 0.8];
const INKED = 0.015;
const TITLE_AFTER = 5;
const TILE = /^(\d+|full)\.webp$/;

let schedule: Table[] | null = null;

function answer(date: string): Table {
	const list = pool();
	if (!list.length) throw new Unavailable('binasdle: no tiles cut yet');
	schedule ??= cycle(list, seed('binasdle'));
	return nth(schedule, dayNumber(config.epoch, date));
}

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

function signedPath(date: string, name: string): string {
	return `${imagePath(puzzle.key, date, name)}?t=${sign(secret(), puzzle.id, date, name)}`;
}

async function image(table: Table, request: ImageRequest): Promise<Response | null> {
	if (!TILE.test(request.name)) return null;
	if (!verify(secret(), request.token, puzzle.id, request.date, request.name)) return null;
	try {
		return new Response(await readFile(binasDir(table.id, request.name)), {
			headers: {
				'content-type': 'image/webp',
				'cache-control': 'private, max-age=86400',
				'x-content-type-options': 'nosniff'
			}
		});
	} catch {
		return null;
	}
}

export default [
	new GuessPuzzle(config, puzzle, {
		entries: tables,
		answer,
		value: (t) => t.id,
		label: (t) => t.full,
		answerLabel: (t) => `${t.id} ${t.full}`,
		normalize: (value) => value.replace(/\s+/g, '').toUpperCase(),
		input: 'code',
		judge: (guess, target) => ({
			outcome: guess.main === target.main ? 'partial' : 'miss',
			feedback: [{ kind: 'direction', up: target.index > guess.index }]
		}),
		hero: (table, stage) => {
			const { width, height, cols, rows, ink } = tiles()[table.id];
			const count = Math.ceil(ink.length * SHOWN[Math.min(stage.wrong, SHOWN.length - 1)]);
			return hint.custom('binas-tiles', {
				width,
				height,
				cols,
				rows,
				label: 'Een stuk uit de Binas',
				tiles: tileOrder(table, stage.date)
					.slice(0, count)
					.map((i) => ({ i, src: signedPath(stage.date, `${i}.webp`) }))
			});
		},
		hints: (table) => [hint.fact('Titel', table.full)],
		shown: (wrong) => (wrong >= TITLE_AFTER ? 1 : 0),
		reveal: (table, stage) => {
			const { width, height } = tiles()[table.id];
			return [
				hint.custom('binas-reveal', {
					id: table.id,
					path: table.path.join(', '),
					title: table.title,
					src: signedPath(stage.date, 'full.webp'),
					width,
					height,
					href: `https://binas.school.gijs6.nl/#${table.id}`
				})
			];
		},
		emoji: { partial: '🟨' },
		image
	})
];
