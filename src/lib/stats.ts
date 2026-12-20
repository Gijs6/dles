import { addDays } from './day.ts';
import type { PuzzleConfig } from './config.ts';

export interface DayRecord {
	score: number;
	won: boolean;
	finishedOn: string;
}

export interface Bucket {
	label: string;
	count: number;
	miss: boolean;
	today: boolean;
}

export interface Stats {
	played: number;
	currentStreak: number;
	bestStreak: number;
	buckets: Bucket[];
}

interface Buckets {
	labels: string[];
	index: (record: DayRecord) => number;
	miss?: number;
}

const ranges = (size: number, last: string) => ({
	labels: [0, 1, 2, 3].map((i) => `${i * size}–${(i + 1) * size - 1}`).concat(last),
	index: (r: DayRecord) => Math.min(Math.floor(r.score / size), 4)
});

export function bucketsFor(puzzle: PuzzleConfig): Buckets {
	if (puzzle.kind === 'guess' || puzzle.kind === 'order') {
		const max = puzzle.max;
		return {
			labels: [...Array.from({ length: max }, (_, i) => String(i + 1)), '✗'],
			index: (r) => (r.won ? Math.min(r.score, max) - 1 : max),
			miss: max
		};
	}
	if (puzzle.kind === 'chain') return ranges(5, '20+');
	return ranges(puzzle.rounds * 20, `${puzzle.rounds * 80}–${puzzle.rounds * 100}`);
}

export function streaks(onTime: Set<string>, today: string): { current: number; best: number } {
	let best = 0;
	for (const date of onTime) {
		if (onTime.has(addDays(date, -1))) continue;
		let length = 0;
		for (let d = date; onTime.has(d); d = addDays(d, 1)) length++;
		best = Math.max(best, length);
	}
	let current = 0;
	for (let d = onTime.has(today) ? today : addDays(today, -1); onTime.has(d); d = addDays(d, -1)) {
		current++;
	}
	return { current, best };
}

export function onTimeDates(records: Record<string, DayRecord>): Set<string> {
	return new Set(
		Object.entries(records).flatMap(([date, r]) => (r.finishedOn === date ? [date] : []))
	);
}

export function puzzleStats(
	records: Record<string, DayRecord>,
	today: string,
	buckets: Buckets
): Stats {
	const counts = buckets.labels.map(() => 0);
	for (const record of Object.values(records)) counts[buckets.index(record)]++;
	const todayIndex = records[today] ? buckets.index(records[today]) : -1;
	const { current, best } = streaks(onTimeDates(records), today);
	return {
		played: Object.keys(records).length,
		currentStreak: current,
		bestStreak: best,
		buckets: buckets.labels.map((label, i) => ({
			label,
			count: counts[i],
			miss: i === buckets.miss,
			today: i === todayIndex
		}))
	};
}

export function dayStats(perPuzzle: Record<string, DayRecord>[], today: string): Stats {
	const counts = new Map<string, number>();
	const onTime = new Set<string>();
	for (const records of perPuzzle) {
		for (const [date, record] of Object.entries(records)) {
			counts.set(date, (counts.get(date) ?? 0) + 1);
			if (record.finishedOn === date) onTime.add(date);
		}
	}
	const size = perPuzzle.length;
	const buckets = Array.from({ length: size }, (_, i) => ({
		label: String(i + 1),
		count: 0,
		miss: false,
		today: counts.get(today) === i + 1
	}));
	for (const n of counts.values()) buckets[Math.min(n, size) - 1].count++;
	const { current, best } = streaks(onTime, today);
	return { played: counts.size, currentStreak: current, bestStreak: best, buckets };
}
