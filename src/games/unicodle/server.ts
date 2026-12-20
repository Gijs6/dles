import type { Suggestion } from '#lib/board.ts';
import type { PuzzleConfig } from '#lib/config.ts';
import { dayNumber } from '#lib/day.ts';
import { normalize } from '#lib/names.ts';
import { GuessPuzzle, hint, type Judgement } from '#lib/server/puzzles/guess.ts';
import { memoize } from '#lib/server/memoize.ts';
import { imagePath } from '#lib/server/puzzles/puzzle.ts';
import { PyRandom } from '#lib/server/random.ts';
import { cycle, seed } from '#lib/server/schedule.ts';
import { CATEGORIES, chars, glyph, hex, utf8, type Char } from './chars.ts';
import config, { type Level } from './config.ts';

const LEVEL_RANK: Record<Level, number> = { easy: 0, medium: 1, hard: 2 };
const SCHEDULE_ORDER = [
	'name/easy',
	'pick/easy',
	'name/medium',
	'pick/medium',
	'name/hard',
	'pick/hard'
];
const CHOICES = 8;
const SEARCH_LIMIT = 8;
const CHOICE_IMAGE = /^c([0-7])\.svg$/;
const GUESS_IMAGE = /^g([0-9a-f]{1,6})\.svg$/;

interface UnicodleDay {
	answers: Map<string, Char>;
	choices: Map<string, Char[]>;
}

const levelOf = (puzzle: PuzzleConfig) => puzzle.key.split('/')[1] as Level;

const pool = memoize((level: Level) => chars().filter((c) => c.level <= LEVEL_RANK[level]));

const schedule = memoize((puzzle: PuzzleConfig) => cycle(pool(levelOf(puzzle)), seed(puzzle.id)));

function confusable(a: Char, b: Char): boolean {
	return (a.skeleton ?? a.cp.toString(16)) === (b.skeleton ?? b.cp.toString(16));
}

function distractors(answer: Char, level: Level, taken: Set<number>, random: PyRandom): Char[] {
	const list = pool(level);
	const scale = list.length / 1500;
	const strict = level !== 'hard';
	const chosen: Char[] = [];
	const weights = list.map((c) =>
		taken.has(c.cp)
			? 0
			: (c.block === answer.block ? 4 * scale : 1) + (8 * scale) / (1 + Math.abs(c.cp - answer.cp))
	);
	while (chosen.length < CHOICES - 1) {
		const total = weights.reduce((a, b) => a + b, 0);
		let roll = random.random() * total;
		let index = 0;
		while (roll >= weights[index] && index < weights.length - 1) roll -= weights[index++];
		const candidate = list[index];
		weights[index] = 0;
		if (strict && [answer, ...chosen].some((c) => confusable(c, candidate))) continue;
		chosen.push(candidate);
	}
	return chosen;
}

const day = memoize(
	(date: string): UnicodleDay => {
		const answers = new Map<string, Char>();
		const used = new Set<number>();
		const number = dayNumber(config.epoch, date);
		for (const key of SCHEDULE_ORDER) {
			const list = schedule(config.puzzles.find((p) => p.key === key)!);
			for (let i = 0; i < list.length; i++) {
				const candidate = list[(number - 1 + i) % list.length];
				if (used.has(candidate.cp)) continue;
				answers.set(key, candidate);
				used.add(candidate.cp);
				break;
			}
		}
		const choices = new Map<string, Char[]>();
		for (const key of SCHEDULE_ORDER.filter((k) => k.startsWith('pick/'))) {
			const answer = answers.get(key)!;
			const level = key.split('/')[1] as Level;
			const others = distractors(answer, level, used, new PyRandom(seed(key, date)));
			const order = new PyRandom(seed(key, date, 'order'));
			choices.set(key, order.shuffle([answer, ...others]));
		}
		return { answers, choices };
	},
	{ limit: 32 }
);

function svg(cp: number, dev: boolean): Response | null {
	const body = glyph(cp);
	if (!body) return null;
	return new Response(body, {
		headers: {
			'content-type': 'image/svg+xml',
			'cache-control': dev ? 'no-store' : 'public, max-age=86400',
			'x-content-type-options': 'nosniff'
		}
	});
}

function reveal(c: Char, src: string) {
	return hint.custom('unicode-reveal', {
		char: String.fromCodePoint(c.cp),
		src,
		name: c.name,
		cldr: c.cldr,
		code: hex(c.cp),
		block: c.block,
		category: `${CATEGORIES[c.category] ?? c.category} (${c.category})`,
		age: `Unicode ${c.age}`,
		utf8: utf8(c.cp)
	});
}

function judge(guess: Char, answer: Char): Judgement {
	const distance = Math.abs(answer.cp - guess.cp);
	const sameBlock = guess.block === answer.block;
	return {
		outcome: 'miss',
		feedback: [
			{ kind: 'value', label: 'Code point', value: hex(guess.cp) },
			{ kind: 'value', label: 'Distance', value: `${distance.toLocaleString('en-GB')} away` },
			{ kind: 'match', label: sameBlock ? 'same block' : 'other block', match: sameBlock }
		]
	};
}

function searchPool(level: Level, query: string, extra: boolean): Suggestion[] {
	const q = normalize(query);
	if (q.length < 2) return [];
	const starts: Char[] = [];
	const contains: Char[] = [];
	for (const c of pool(level)) {
		const keys = [c.name, ...(extra && c.cldr ? [c.cldr] : []), ...(c.aliases ?? [])].map(
			normalize
		);
		if (keys.some((k) => k.startsWith(q))) starts.push(c);
		else if (keys.some((k) => k.includes(q))) contains.push(c);
		if (starts.length >= SEARCH_LIMIT) break;
	}
	return [...starts, ...contains]
		.slice(0, SEARCH_LIMIT)
		.map((c) => ({ value: c.name, extra: extra ? c.cldr : null }));
}

function namePuzzle(puzzle: PuzzleConfig): GuessPuzzle<Char> {
	const level = levelOf(puzzle);
	const glyphPath = (date: string) => imagePath(puzzle.key, date, 'glyph.svg');
	return new GuessPuzzle(config, puzzle, {
		entries: pool(level),
		answer: (date) => day(date).answers.get(puzzle.key)!,
		value: (c) => c.name,
		search: (query, extra) => searchPool(level, query, extra),
		judge,
		guessSrc: (c, date) => imagePath(puzzle.key, date, `g${c.cp.toString(16)}.svg`),
		hero: (_answer, stage) =>
			hint.custom('unicode-glyph', { src: glyphPath(stage.date), label: 'The character to name' }),
		reveal: (answer, stage) => [reveal(answer, glyphPath(stage.date))],
		image: (answer, request, dev) => {
			if (request.name === 'glyph.svg') return svg(answer.cp, dev);
			const guessed = GUESS_IMAGE.exec(request.name);
			const cp = guessed ? parseInt(guessed[1], 16) : -1;
			return pool(level).some((c) => c.cp === cp) ? svg(cp, dev) : null;
		}
	});
}

function pickPuzzle(puzzle: PuzzleConfig): GuessPuzzle<Char> {
	const choicesOf = (date: string) => day(date).choices.get(puzzle.key)!;
	return new GuessPuzzle(config, puzzle, {
		entries: pool(levelOf(puzzle)),
		answer: (date) => day(date).answers.get(puzzle.key)!,
		value: (c) => c.name,
		label: (c) => c.name,
		choices: (_answer, date) => choicesOf(date),
		hero: (answer) => hint.custom('unicode-name', { name: answer.name, cldr: answer.cldr }),
		reveal: (answer, stage) => {
			const index = choicesOf(stage.date).indexOf(answer);
			return [reveal(answer, imagePath(puzzle.key, stage.date, `c${index}.svg`))];
		},
		image: (_answer, request, dev) => {
			const match = CHOICE_IMAGE.exec(request.name);
			const choice = match && choicesOf(request.date)[Number(match[1])];
			return choice ? svg(choice.cp, dev) : null;
		}
	});
}

export default config.puzzles.map((p) =>
	p.key.startsWith('name/') ? namePuzzle(p) : pickPuzzle(p)
);
