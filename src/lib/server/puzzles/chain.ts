import type { GameConfig, PuzzleConfig } from '#lib/config.ts';
import type { Board, ChainStep, ChainView, MoveOutcome } from '#lib/board.ts';
import { Puzzle, type ImageRequest, type ImageResponse } from './puzzle.ts';
import { PyRandom } from '#lib/server/random.ts';

export interface ChainDef<E> {
	seed: () => string;
	entries: E[];
	name: (entry: E) => string;
	value: (entry: E) => number;
	label?: (entry: E) => string;
	image?: (entry: E, dev: boolean) => ImageResponse;
	distance?: (a: E, b: E) => number;
	goal?: (step: number, random: PyRandom) => number;
	sample?: number;
}

const SAMPLE = 24;
const EMOJI_CAP = 10;
const MOVES = new Set(['more', 'less']);
const STEP_IMAGE = /^s(\d{1,4})$/;

export function target(step: number, roll: number): number {
	const base = 0.12 + 1.5 * 0.86 ** step;
	return base * (0.45 + 1.1 * roll);
}

const ratio = (a: number, b: number) => Math.abs(Math.log(Math.max(1, a) / Math.max(1, b)));

function defaultGoal(step: number, random: PyRandom): number {
	return random.random() < 0.15 ? 2 : target(step, random.random());
}

export class ChainPuzzle<E> extends Puzzle<ChainView> {
	readonly def: ChainDef<E>;
	private readonly cache = new Map<string, E[]>();

	constructor(game: GameConfig, config: PuzzleConfig, def: ChainDef<E>) {
		super(game, config);
		this.def = def;
	}

	sequence(date: string, length: number): E[] {
		const known = this.cache.get(date);
		if (known && known.length >= length) return known;
		const { value, goal: pick = defaultGoal, sample = SAMPLE } = this.def;
		const distance = this.def.distance ?? ((a: E, b: E) => ratio(value(a), value(b)));
		const random = new PyRandom(`${this.def.seed()}:${date}`);
		const pool = random.shuffle([...this.def.entries]);
		const chain: E[] = [pool.pop() as E];
		const want = Math.min(Math.max(length, 32), this.def.entries.length);
		while (chain.length < want) {
			const prev = chain.at(-1)!;
			const goal = pick(chain.length - 1, random);
			let best = pool.length - 1;
			let bestScore = Infinity;
			for (let i = pool.length - 1; i >= Math.max(0, pool.length - sample); i--) {
				const score = Math.abs(distance(pool[i], prev) - goal);
				if (score < bestScore) {
					bestScore = score;
					best = i;
				}
			}
			chain.push(...pool.splice(best, 1));
			random.shuffle(pool);
		}
		this.cache.set(date, chain);
		if (this.cache.size > 64) this.cache.delete(this.cache.keys().next().value!);
		return chain;
	}

	board(date: string, moves: string[]): Board<ChainView> | null {
		if (!moves.every((m) => MOVES.has(m))) return null;
		const { value } = this.def;
		const chain = this.sequence(date, moves.length + 2);
		const step = (i: number, revealed: boolean) => this.step(date, chain[i], i, revealed);
		const steps: ChainStep[] = [{ ...step(0, true), answer: null, correct: null }];
		let missed = false;
		for (const [i, move] of moves.entries()) {
			const next = chain[i + 1];
			if (!next || missed) return null;
			const diff = value(next) - value(chain[i]);
			const correct = diff === 0 || (move === 'more') === diff > 0;
			steps.push({ ...step(i + 1, true), answer: move as 'more' | 'less', correct });
			missed = !correct;
		}
		const exhausted = moves.length + 1 >= chain.length;
		const done = missed || exhausted;
		if (!done) {
			steps.push({ ...step(moves.length + 1, false), answer: null, correct: null });
		}
		const score = moves.length - (missed ? 1 : 0);
		const result = done
			? {
					score,
					won: true,
					label: this.t.inARow(score),
					emoji:
						'🟩'.repeat(Math.min(score, EMOJI_CAP)) +
						(score > EMOJI_CAP ? '➕' : '') +
						(missed ? '🟥' : '')
				}
			: null;
		return this.assemble(date, moves, { kind: 'chain', steps }, result);
	}

	image(request: ImageRequest, dev: boolean): ImageResponse {
		const index = Number(STEP_IMAGE.exec(request.name)?.[1] ?? NaN);
		const entry = Number.isNaN(index) ? null : this.sequence(request.date, index + 1)[index];
		return entry && this.def.image ? this.def.image(entry, dev) : null;
	}

	private step(date: string, entry: E, index: number, revealed: boolean) {
		const { name, value, label, image } = this.def;
		return {
			name: name(entry),
			value: revealed ? value(entry) : null,
			...(revealed && label ? { label: label(entry) } : {}),
			...(image ? { src: this.imagePath(date, `s${index}`) } : {})
		};
	}

	move(date: string, moves: string[], input: string): MoveOutcome | null {
		const board = this.board(date, moves);
		if (!board) return null;
		if (board.result) return { board, error: 'finished' };
		if (!MOVES.has(input)) return { board, error: 'invalid' };
		return { board: this.board(date, [...moves, input])!, error: null };
	}
}
