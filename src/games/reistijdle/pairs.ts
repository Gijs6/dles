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

export function tiers(list: Station[], count: number): Station[][] {
	return Array.from({ length: count }, (_, i) => list.filter((s) => s.class === i + 1));
}

function pick(
	random: PyRandom,
	[left, right]: [Station[], Station[]],
	[min, max]: [number, number],
	used: Set<string>
): Pair | null {
	for (let attempt = 0; attempt < 2000; attempt++) {
		const a = left[random.below(left.length)];
		const b = right[random.below(right.length)];
		const km = distanceKm(a, b);
		if (a === b || km < min || km >= max || used.has(a.code) || used.has(b.code)) continue;
		used.add(a.code);
		used.add(b.code);
		return { from: a.code, to: b.code };
	}
	return null;
}

export function pairsFor(seed: string, date: string, list: Station[]): Pair[] {
	const random = new PyRandom(`${seed}:${date}`);
	const levels = tiers(list, BANDS.length);
	const bands = random.shuffle([...BANDS]);
	const used = new Set<string>();
	return levels.map((level, i) => {
		const near = levels.slice(Math.max(0, i - 1), i + 1).flat();
		const pools: [Station[], Station[]][] = [
			[level, level],
			[level, near],
			[level, levels.slice(0, i + 1).flat()],
			[list, list]
		];
		for (const pool of pools) {
			const pair = pick(random, pool, bands[i], used);
			if (pair) return random.below(2) ? pair : { from: pair.to, to: pair.from };
		}
		throw new Error(`no pair for ride ${i + 1}`);
	});
}
