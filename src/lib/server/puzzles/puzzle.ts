import type { Board, Day, MoveOutcome, Suggestion, View } from '#lib/board.ts';
import type { GameConfig, PuzzleConfig } from '#lib/config.ts';
import { EPOCH, addDays, dayNumber, isDate, today } from '#lib/day.ts';
import { STRINGS, type Strings } from '#lib/i18n.ts';

export class Unavailable extends Error {}

export interface ImageRequest {
	date: string;
	name: string;
	token: string | null;
	override: string | null;
}

export type ImageResponse = Promise<Response | null> | Response | null;

export function imagePath(key: string, date: string, name: string): string {
	return `/img/${key ? `${key}/` : ''}${date}/${name}`;
}

export abstract class Puzzle<V extends View = View> {
	readonly game: GameConfig;
	readonly config: PuzzleConfig;
	readonly t: Strings;

	constructor(game: GameConfig, config: PuzzleConfig) {
		this.game = game;
		this.config = config;
		this.t = STRINGS[game.lang];
	}

	get key(): string {
		return this.config.key;
	}

	get id(): string {
		return this.config.id;
	}

	get epoch(): string {
		return this.game.epoch ?? EPOCH;
	}

	today(): string {
		return today();
	}

	number(date: string): number {
		return dayNumber(date, this.epoch);
	}

	isPlayable(date: string): boolean {
		return isDate(date) && date >= this.epoch && date <= this.today();
	}

	imagePath(date: string, name: string): string {
		return imagePath(this.key, date, name);
	}

	day(date: string, override: string | null = null): Day {
		const now = this.today();
		const initial = this.board(date, [], override);
		if (!initial) throw new Error(`${this.id}: no board for ${date}`);
		return {
			date,
			today: now,
			number: this.number(date),
			isToday: date === now,
			prev: date > this.epoch ? addDays(date, -1) : null,
			next: date < now ? addDays(date, 1) : null,
			initial
		};
	}

	abstract board(date: string, moves: string[], override?: string | null): Board<V> | null;

	abstract move(
		date: string,
		moves: string[],
		input: string,
		override?: string | null
	): MoveOutcome | null;

	image(_request: ImageRequest, _dev: boolean): ImageResponse {
		return null;
	}

	names(): string[] | null {
		return null;
	}

	search(_query: string, _extra: boolean): Suggestion[] | null {
		return null;
	}

	findAnswer(_name: string): string | null {
		return null;
	}

	warm(): void {}

	protected assemble(date: string, moves: string[], view: V, result: Board['result']): Board<V> {
		return { puzzle: this.key, date, number: this.number(date), moves, result, view };
	}
}
