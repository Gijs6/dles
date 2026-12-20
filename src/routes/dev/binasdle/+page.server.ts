import { devOnly } from '#lib/server/dev.ts';
import { BOOK, CROPS, PROPOSALS, readJson, REJECTED, type Crop } from '#games/binasdle/crops.ts';

interface BookTable {
	id: string;
	title: string;
	parent?: string;
	page: number;
}

export function load() {
	devOnly();
	const { tables } = readJson<{ tables: BookTable[] }>(BOOK, { tables: [] });
	const parents = new Set(tables.map((t) => t.parent).filter(Boolean));
	const proposals = readJson<Record<string, Crop | null>>(PROPOSALS, {});
	const crops = readJson<Record<string, Crop>>(CROPS, {});
	const rejected = new Set(readJson<string[]>(REJECTED, []));
	return {
		entries: tables
			.filter((t) => !parents.has(t.id))
			.map((t) => ({
				id: t.id,
				title: t.title,
				page: t.page,
				crop: crops[t.id] ?? proposals[t.id] ?? null,
				status: t.id in crops ? 'approved' : rejected.has(t.id) ? 'rejected' : 'open'
			}))
	};
}
