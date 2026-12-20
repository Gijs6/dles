import type { Board } from '#lib/board.ts';
import type { PuzzleConfig } from '#lib/config.ts';
import { today } from '#lib/day.ts';
import { bucketsFor, puzzleStats, type DayRecord, type Stats } from '#lib/stats.ts';

export interface StoredDay {
	moves: string[];
	board: Board | null;
	finishedOn: string | null;
	result: { score: number; won: boolean } | null;
}

interface Saved {
	v: 2;
	days: Record<string, StoredDay>;
}

interface LegacyDay {
	board: { status: 'playing' | 'won' | 'lost'; guesses: { name: string }[] };
	finishedOn: string | null;
}

export function migrate(days: Record<string, LegacyDay>): Record<string, StoredDay> {
	const result: Record<string, StoredDay> = {};
	for (const [date, day] of Object.entries(days)) {
		const { status, guesses } = day.board;
		result[date] = {
			moves: guesses.map((g) => g.name),
			board: null,
			finishedOn: status === 'playing' ? null : day.finishedOn,
			result: status === 'playing' ? null : { score: guesses.length, won: status === 'won' }
		};
	}
	return result;
}

function settle(days: Record<string, StoredDay>, puzzle: PuzzleConfig) {
	if (puzzle.kind !== 'chain') return days;
	for (const day of Object.values(days)) {
		if (day.result) day.result.won = true;
		if (day.board?.result) day.board.result.won = true;
	}
	return days;
}

function read(key: string): Record<string, StoredDay> {
	try {
		const saved = JSON.parse(localStorage.getItem(key) ?? 'null');
		if (saved?.v === 2) return (saved as Saved).days;
		if (saved?.v === 1) return migrate(saved.days);
	} catch {}
	return {};
}

export class PuzzleStore {
	days = $state<Record<string, StoredDay>>({});
	loaded = $state(false);
	readonly puzzle: PuzzleConfig;
	private readonly key: string;

	constructor(puzzle: PuzzleConfig) {
		this.puzzle = puzzle;
		this.key = `dle:${puzzle.id}`;
	}

	load() {
		this.days = settle(read(this.key), this.puzzle);
		this.loaded = true;
		window.addEventListener('storage', (event) => {
			if (event.key === this.key) this.days = settle(read(this.key), this.puzzle);
		});
	}

	private persist() {
		try {
			const saved: Saved = { v: 2, days: $state.snapshot(this.days) };
			localStorage.setItem(this.key, JSON.stringify(saved));
		} catch {}
	}

	day(date: string): StoredDay | null {
		return this.days[date] ?? null;
	}

	save(board: Board) {
		const finishedOn = this.days[board.date]?.finishedOn ?? (board.result ? today() : null);
		this.days[board.date] = {
			moves: board.moves,
			board,
			finishedOn,
			result: board.result ? { score: board.result.score, won: board.result.won } : null
		};
		this.persist();
	}

	forget(date?: string) {
		if (date) delete this.days[date];
		else this.days = {};
		this.persist();
	}

	records(): Record<string, DayRecord> {
		const records: Record<string, DayRecord> = {};
		for (const [date, day] of Object.entries(this.days)) {
			if (day.result && day.finishedOn) {
				records[date] = { ...day.result, finishedOn: day.finishedOn };
			}
		}
		return records;
	}

	stats(): Stats {
		return puzzleStats(this.records(), today(), bucketsFor(this.puzzle));
	}
}

export function clearLegacyStorage(keys: string[]) {
	for (const key of keys) {
		try {
			localStorage.removeItem(key);
		} catch {}
	}
}
