import type { Station } from '#lib/server/datasets.ts';
import { distanceKm } from '#lib/server/geo.ts';
import type { Pair } from '#lib/server/puzzles/estimate.ts';
import { PyRandom } from '#lib/server/random.ts';

const BANDS: [number, number][] = [
	[12, 40],
	[40, 80],
	[80, 130],
	[130, 190],
	[190, 400]
];

export function pairsFor(seed: string, date: string, list: Station[]): Pair[] {
	const random = new PyRandom(`${seed}:${date}`);
	const used = new Set<string>();
	const pairs: Pair[] = [];
	for (const [min, max] of BANDS) {
		for (let attempt = 0; attempt < 500; attempt++) {
			const a = list[random.below(list.length)];
			const b = list[random.below(list.length)];
			const km = distanceKm(a, b);
			if (a === b || km < min || km >= max || used.has(a.code) || used.has(b.code)) continue;
			used.add(a.code);
			used.add(b.code);
			pairs.push({ from: a.code, to: b.code });
			break;
		}
	}
	return random.shuffle(pairs);
}
