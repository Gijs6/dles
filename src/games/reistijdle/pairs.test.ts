import { describe, expect, it } from 'vitest';
import stations from '#data/stations.json' with { type: 'json' };
import { distanceKm } from '#lib/server/geo.ts';
import { addDays } from '#lib/day.ts';
import config from './config.ts';
import { pairsFor, tiers } from './pairs.ts';

describe('pairsFor', () => {
	const list = stations.stations;
	const byCode = new Map(list.map((s) => [s.code, s]));

	it('picks five pairs from short to long without repeating a station', () => {
		const pairs = pairsFor('seed', config.epoch, list);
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
		expect(pairsFor('seed', config.epoch, list)).toEqual(pairsFor('seed', config.epoch, list));
		expect(pairsFor('seed', config.epoch, list)).not.toEqual(
			pairsFor('seed', addDays(config.epoch, 1), list)
		);
	});

	it('goes from well-known to obscure stations, one tier per ride', () => {
		const level = new Map(tiers(list, 5).flatMap((tier, i) => tier.map((s) => [s.code, i])));
		for (let date = config.epoch; date < addDays(config.epoch, 365); date = addDays(date, 1)) {
			const pairs = pairsFor('seed', date, list);
			expect(pairs).toHaveLength(5);
			pairs.forEach((pair, i) => {
				expect(Math.max(level.get(pair.from)!, level.get(pair.to)!)).toBe(i);
			});
		}
	});
});
