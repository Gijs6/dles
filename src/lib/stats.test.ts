import { describe, expect, it } from 'vitest';
import type { PuzzleConfig } from './config.ts';
import { bucketsFor, puzzleStats, dayStats, streaks } from './stats.ts';

const config: PuzzleConfig = {
	key: '',
	id: 'x',
	variant: null,
	kind: 'guess',
	max: 6,
	countdown: '',
	text: { label: '', submit: '', invalid: '', duplicate: '', reveal: '' }
};

describe('streaks', () => {
	it('counts consecutive days, also when today is not played yet', () => {
		const days = new Set(['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-15', '2026-12-16']);
		expect(streaks(days, '2026-12-16')).toEqual({ current: 2, best: 3 });
		expect(streaks(days, '2026-12-17')).toEqual({ current: 2, best: 3 });
		expect(streaks(days, '2026-12-18')).toEqual({ current: 0, best: 3 });
	});
});

describe('puzzleStats', () => {
	it('fills buckets and only counts days finished on the day for the streak', () => {
		const stats = puzzleStats(
			{
				'2026-12-14': { score: 2, won: true, finishedOn: '2026-12-14' },
				'2026-12-15': { score: 6, won: false, finishedOn: '2026-12-15' },
				'2026-12-16': { score: 3, won: true, finishedOn: '2026-12-18' }
			},
			'2026-12-15',
			bucketsFor(config)
		);
		expect(stats.played).toBe(3);
		expect(stats.currentStreak).toBe(2);
		expect(stats.buckets.map((b) => b.count)).toEqual([0, 1, 1, 0, 0, 0, 1]);
		expect(stats.buckets.at(-1)).toMatchObject({ label: '✗', miss: true, today: true });
	});
});

describe('dayStats', () => {
	it('counts how many puzzles were finished per day', () => {
		const a = { '2026-12-14': { score: 1, won: true, finishedOn: '2026-12-14' } };
		const b = {
			'2026-12-14': { score: 1, won: true, finishedOn: '2026-12-14' },
			'2026-12-15': { score: 1, won: true, finishedOn: '2026-12-15' }
		};
		const stats = dayStats([a, b, {}], '2026-12-15');
		expect(stats.played).toBe(2);
		expect(stats.currentStreak).toBe(2);
		expect(stats.buckets.map((x) => x.count)).toEqual([1, 1, 0]);
		expect(stats.buckets[0].today).toBe(true);
	});
});
