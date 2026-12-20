import type { Day, MoveError } from '#lib/board.ts';
import { fetchBoard, fetchMove } from '#lib/ui/api.ts';
import type { PuzzleStore } from '#lib/ui/store.svelte.ts';

export type Problem = MoveError | 'network';

const synced = new Set<string>();

export class Play {
	error = $state<Problem | null>(null);
	pending = $state(false);
	fresh = $state(Infinity);
	readonly day: Day;
	private readonly store: PuzzleStore;
	private readonly base: string;

	constructor(base: string, store: PuzzleStore, day: Day) {
		this.base = base;
		this.store = store;
		this.day = day;
	}

	get board() {
		return this.store.day(this.day.date)?.board ?? this.day.initial;
	}

	sync() {
		const stored = this.store.day(this.day.date);
		const key = `${this.store.puzzle.id}:${this.day.date}`;
		if (!stored || synced.has(key)) return;
		synced.add(key);
		fetchBoard(this.base, this.day.initial.puzzle, this.day.date, stored.moves)
			.then((board) => this.store.save(board))
			.catch(() => {});
	}

	async move(input: string): Promise<boolean> {
		if (this.pending) return false;
		this.pending = true;
		this.error = null;
		const before = this.board;
		try {
			const outcome = await fetchMove(this.base, before, input);
			if (outcome.error && outcome.error !== 'finished') {
				this.error = outcome.error;
				return false;
			}
			this.fresh = before.moves.length;
			this.store.save(outcome.board);
			return true;
		} catch {
			this.error = 'network';
			return false;
		} finally {
			this.pending = false;
		}
	}
}
