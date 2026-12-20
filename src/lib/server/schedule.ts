import { DLES_SEED } from '$app/env/private';
import { PyRandom } from './random.ts';

export function seed(...parts: string[]): string {
	if (!DLES_SEED) throw new Error('DLES_SEED is not set');
	return [DLES_SEED, ...parts].join(':');
}

export function cycle<E>(entries: E[], seed: string, stable = entries.length): E[] {
	const base = new PyRandom(seed).shuffle(entries.slice(0, stable));
	if (entries.length <= stable) return base;
	return [...base, ...new PyRandom(`${seed}:+${stable}`).shuffle(entries.slice(stable))];
}

export function nth<E>(list: E[], number: number): E {
	return list[(number - 1) % list.length];
}
