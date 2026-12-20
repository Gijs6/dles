import { describe, expect, it } from 'vitest';
import { memoize } from './memoize.ts';

describe('memoize', () => {
	it('computes each key once and drops the oldest key past the limit', () => {
		const calls: number[] = [];
		const double = memoize(
			(n: number) => {
				calls.push(n);
				return n * 2;
			},
			{ limit: 2 }
		);
		expect([double(1), double(1), double(2), double(3), double(1)]).toEqual([2, 2, 4, 6, 2]);
		expect(calls).toEqual([1, 2, 3, 1]);
	});

	it('uses a custom key', () => {
		const join = memoize((a: string, b: string) => ({ value: a + b }), {
			key: (a, b) => `${a}|${b}`
		});
		expect(join('x', 'y')).toBe(join('x', 'y'));
	});
});
