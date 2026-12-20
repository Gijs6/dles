import { describe, expect, it } from 'vitest';
import { migrate } from './store.svelte.ts';

describe('migrate', () => {
	it('turns v1 Gemeentle days into v2 moves and results', () => {
		const days = migrate({
			'2026-06-01': {
				board: { status: 'won', guesses: [{ name: 'Utrecht' }, { name: 'Zeist' }] },
				finishedOn: '2026-06-01'
			},
			'2026-06-02': { board: { status: 'playing', guesses: [{ name: 'Ede' }] }, finishedOn: null },
			'2026-06-03': { board: { status: 'lost', guesses: [] }, finishedOn: '2026-06-04' }
		});
		expect(days['2026-06-01']).toEqual({
			moves: ['Utrecht', 'Zeist'],
			board: null,
			finishedOn: '2026-06-01',
			result: { score: 2, won: true }
		});
		expect(days['2026-06-02']).toMatchObject({ moves: ['Ede'], finishedOn: null, result: null });
		expect(days['2026-06-03'].result).toEqual({ score: 0, won: false });
	});
});
