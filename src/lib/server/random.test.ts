import { describe, expect, it } from 'vitest';
import { PyRandom } from './random.ts';

describe('PyRandom', () => {
	it('matches CPython random.Random(seed).shuffle', () => {
		const items = new PyRandom('dle-test-seed').shuffle([...Array(20).keys()]);
		expect(items).toEqual([2, 5, 10, 12, 14, 8, 4, 17, 18, 15, 7, 19, 6, 9, 3, 13, 0, 11, 1, 16]);
	});

	it('matches CPython random.Random(seed).random and randrange', () => {
		const random = new PyRandom('dle-test-seed');
		expect([random.random(), random.random(), random.random()]).toEqual([
			0.5311601686558446, 0.9699081284513201, 0.6599818095739843
		]);
		expect(random.below(1000)).toBe(691);
	});
});
