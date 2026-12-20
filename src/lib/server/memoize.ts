interface MemoizeOptions<A extends unknown[]> {
	key?: (...args: A) => unknown;
	limit?: number;
}

export function memoize<A extends unknown[], V>(
	compute: (...args: A) => V,
	{ key = (...args) => args[0], limit = Infinity }: MemoizeOptions<A> = {}
): (...args: A) => V {
	const cache = new Map<unknown, V>();
	return (...args) => {
		const k = key(...args);
		if (cache.has(k)) return cache.get(k)!;
		const value = compute(...args);
		cache.set(k, value);
		if (cache.size > limit) cache.delete(cache.keys().next().value);
		return value;
	};
}
