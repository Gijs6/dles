import { NS_API_KEY } from '$app/env/private';
import { EPOCH, addDays, today } from '#lib/day.ts';
import { stations } from '#lib/server/datasets.ts';
import { distanceKm } from '#lib/server/geo.ts';
import { memoize } from '#lib/server/memoize.ts';
import { dataDir } from '#lib/server/paths.ts';
import { EstimatePuzzle, type Pair } from '#lib/server/puzzles/estimate.ts';
import { seed } from '#lib/server/schedule.ts';
import config from './config.ts';
import { pairsFor } from './pairs.ts';
import { TripCache } from './trips.ts';

const AHEAD_DAYS = 14;

const trips = new TripCache(dataDir('reistijdle', 'trips'));
const stationsByCode = new Map(stations.map((s) => [s.code, s]));

const pairs = memoize((date: string) => pairsFor(seed('reistijdle'), date, stations));

function warm() {
	const last = addDays(today(), AHEAD_DAYS);
	const all: Pair[] = [];
	for (let date = EPOCH; date <= last; date = addDays(date, 1)) all.push(...pairs(date));
	trips.warm(all, NS_API_KEY).catch(() => {});
}

export default [
	new EstimatePuzzle(config, config.puzzles[0], {
		rounds: (date) =>
			pairs(date).map((pair) => {
				const from = stationsByCode.get(pair.from)!;
				const to = stationsByCode.get(pair.to)!;
				return { from: from.name, to: to.name, km: distanceKm(from, to), trip: trips.get(pair) };
			}),
		warm
	})
];
