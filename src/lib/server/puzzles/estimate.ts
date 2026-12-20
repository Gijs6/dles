import type { GameConfig, PuzzleConfig } from '#lib/config.ts';
import type { Board, EstimateView, Leg, MoveOutcome, Round } from '#lib/board.ts';
import { Puzzle, Unavailable } from './puzzle.ts';

export interface Trip {
	minutes: number;
	legs: Leg[];
}

export interface Pair {
	from: string;
	to: string;
}

export interface RoundSource {
	from: string;
	to: string;
	km: number;
	trip: Trip | null;
}

export interface EstimateDef {
	rounds: (date: string) => RoundSource[];
	warm?: () => void;
}

export const MAX_MINUTES = 600;
const PERFECT_WITHIN = 2;
const INTEGER = /^\d{1,4}$/;

export function points(guess: number, actual: number): number {
	if (Math.abs(guess - actual) <= PERFECT_WITHIN) return 100;
	const off = Math.abs(Math.log(guess / actual)) / Math.LN2;
	return Math.max(0, Math.round(100 * (1 - off)));
}

export function block(score: number): string {
	if (score >= 90) return '🟩';
	if (score >= 60) return '🟨';
	if (score >= 30) return '🟧';
	return '🟥';
}

export class EstimatePuzzle extends Puzzle<EstimateView> {
	readonly def: EstimateDef;

	constructor(game: GameConfig, config: PuzzleConfig, def: EstimateDef) {
		super(game, config);
		this.def = def;
	}

	trips(date: string): { pair: Pair; km: number; trip: Trip }[] {
		return this.def.rounds(date).map(({ from, to, km, trip }) => {
			if (!trip) throw new Unavailable(`${this.id}: no trip ${from} → ${to}`);
			return { pair: { from, to }, km, trip };
		});
	}

	board(date: string, moves: string[]): Board<EstimateView> | null {
		const trips = this.trips(date);
		if (moves.length > trips.length) return null;
		if (!moves.every((m) => INTEGER.test(m) && Number(m) <= MAX_MINUTES)) return null;
		const done = moves.length === trips.length;
		const rounds: Round[] = trips.map(({ pair, km, trip }, i) => {
			const guess = i < moves.length ? Number(moves[i]) : null;
			const hidden = i > moves.length;
			return {
				from: hidden ? null : pair.from,
				to: hidden ? null : pair.to,
				km: hidden ? null : Math.round(km),
				guess,
				actual: guess === null ? null : trip.minutes,
				points: guess === null ? null : points(guess, trip.minutes),
				legs: done ? trip.legs : null
			};
		});
		const total = rounds.reduce((sum, r) => sum + (r.points ?? 0), 0);
		const max = trips.length * 100;
		const result = done
			? {
					score: total,
					won: true,
					label: `${total}/${max}`,
					emoji: rounds.map((r) => block(r.points!)).join('')
				}
			: null;
		return this.assemble(date, moves, { kind: 'estimate', rounds }, result);
	}

	warm(): void {
		this.def.warm?.();
	}

	move(date: string, moves: string[], input: string): MoveOutcome | null {
		const board = this.board(date, moves);
		if (!board) return null;
		if (board.result) return { board, error: 'finished' };
		const value = input.trim();
		if (!INTEGER.test(value) || Number(value) < 1 || Number(value) > MAX_MINUTES) {
			return { board, error: 'invalid' };
		}
		return { board: this.board(date, [...moves, String(Number(value))])!, error: null };
	}
}
