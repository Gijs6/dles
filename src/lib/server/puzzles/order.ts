import type { Board, MoveOutcome, OrderAttempt, OrderView, Result } from '#lib/board.ts';
import type { GameConfig, PuzzleConfig } from '#lib/config.ts';
import { PyRandom } from '#lib/server/random.ts';
import { Puzzle, type ImageRequest, type ImageResponse } from './puzzle.ts';

export interface OrderDef<E> {
	items: (date: string) => E[];
	title: (entry: E) => string;
	code: (entry: E) => string;
	image?: (entry: E, dev: boolean) => ImageResponse;
}

interface Layout<E> {
	items: E[];
	shown: E[];
}

const EMOJI = { hit: '🟩', miss: '🟥', unused: '⬛' };
const ITEM_IMAGE = /^i(\d+)$/;
const SEPARATOR = ',';

const solved = (attempt: OrderAttempt | undefined) => !!attempt?.correct.every(Boolean);

export class OrderPuzzle<E> extends Puzzle<OrderView> {
	readonly def: OrderDef<E>;
	readonly max: number;

	constructor(game: GameConfig, config: PuzzleConfig, def: OrderDef<E>) {
		super(game, config);
		if (config.kind !== 'order') throw new Error(`${config.id} is not an order puzzle`);
		this.def = def;
		this.max = config.max;
	}

	layout(date: string): Layout<E> {
		const items = this.def.items(date);
		if (items.length < 2) throw new Error(`${this.id}: needs two or more items on ${date}`);
		const random = new PyRandom(`${this.id}:${date}`);
		let shown = items;
		while (shown.every((entry, i) => entry === items[i])) shown = random.shuffle([...items]);
		return { items, shown };
	}

	board(date: string, moves: string[]): Board<OrderView> | null {
		if (moves.length > this.max) return null;
		const { items, shown } = this.layout(date);
		const attempts: OrderAttempt[] = [];
		for (const move of moves) {
			const order = parse(move, items.length);
			if (!order || solved(attempts.at(-1))) return null;
			attempts.push({ order, correct: order.map((id, i) => shown[Number(id)] === items[i]) });
		}
		const won = solved(attempts.at(-1));
		const done = won || attempts.length === this.max;
		const { title, code, image } = this.def;
		const card = (entry: E) => {
			const src = image && this.imagePath(date, `i${shown.indexOf(entry)}`);
			return { title: title(entry), ...(src ? { src } : {}) };
		};
		const view: OrderView = {
			kind: 'order',
			max: this.max,
			items: shown.map((entry, i) => ({ id: String(i), ...card(entry) })),
			attempts,
			solution: done ? items.map((entry) => ({ code: code(entry), ...card(entry) })) : null
		};
		return this.assemble(date, moves, view, done ? this.result(attempts, won) : null);
	}

	move(date: string, moves: string[], input: string): MoveOutcome | null {
		const board = this.board(date, moves);
		if (!board) return null;
		if (board.result) return { board, error: 'finished' };
		const order = parse(input.trim(), board.view.items.length);
		if (!order) return { board, error: 'invalid' };
		const move = order.join(SEPARATOR);
		if (moves.includes(move)) return { board, error: 'duplicate' };
		return { board: this.board(date, [...moves, move])!, error: null };
	}

	image(request: ImageRequest, dev: boolean): ImageResponse {
		const index = ITEM_IMAGE.exec(request.name)?.[1];
		const entry = index === undefined ? null : this.layout(request.date).shown[Number(index)];
		return entry && this.def.image ? this.def.image(entry, dev) : null;
	}

	private result(attempts: OrderAttempt[], won: boolean): Result {
		const tried = attempts.length;
		return {
			score: tried,
			won,
			label: `${won ? tried : 'X'}/${this.max}`,
			emoji:
				attempts.map((a) => (solved(a) ? EMOJI.hit : EMOJI.miss)).join('') +
				EMOJI.unused.repeat(this.max - tried)
		};
	}
}

function parse(move: string, count: number): string[] | null {
	const order = move.split(SEPARATOR);
	const valid =
		order.length === count &&
		order.every((id) => /^\d+$/.test(id) && Number(id) < count) &&
		new Set(order).size === count;
	return valid ? order : null;
}
