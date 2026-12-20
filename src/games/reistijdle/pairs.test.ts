import { describe, expect, it } from 'vitest';
import stations from '#data/stations.json' with { type: 'json' };
import { distanceKm } from '#lib/server/geo.ts';
import { pairsFor } from './pairs.ts';

describe('pairsFor', () => {
	const list = stations.stations;
	const byCode = new Map(list.map((s) => [s.code, s]));

	it('picks five pairs from short to long without repeating a station', () => {
		const pairs = pairsFor('seed', '2026-12-12', list);
		expect(pairs).toHaveLength(5);
		const codes = pairs.flatMap((p) => [p.from, p.to]);
		expect(new Set(codes).size).toBe(10);
		const km = pairs
			.map((p) => distanceKm(byCode.get(p.from)!, byCode.get(p.to)!))
			.sort((a, b) => a - b);
		expect(km[0]).toBeLessThan(40);
		expect(km[4]).toBeGreaterThanOrEqual(190);
	});

	it('is stable per day and differs between days', () => {
		expect(pairsFor('seed', '2026-12-12', list)).toEqual(pairsFor('seed', '2026-12-12', list));
		expect(pairsFor('seed', '2026-12-12', list)).not.toEqual(pairsFor('seed', '2026-12-13', list));
	});
});
