import { error, json } from '@sveltejs/kit';
import { devOnly } from '#lib/server/dev.ts';
import { CROPS, readJson, REJECTED, writeJson, type Crop } from '#games/binasdle/crops.ts';

export async function POST({ request }) {
	devOnly();
	const { id, status, crop } = (await request.json()) as {
		id: string;
		status: 'approved' | 'rejected' | 'open';
		crop: Crop | null;
	};
	if (typeof id !== 'string') error(400, 'Bad Request');
	const crops = readJson<Record<string, Crop>>(CROPS, {});
	const rejected = new Set(readJson<string[]>(REJECTED, []));
	delete crops[id];
	rejected.delete(id);
	if (status === 'approved' && crop) crops[id] = crop;
	if (status === 'rejected') rejected.add(id);
	const sorted = Object.fromEntries(
		Object.entries(crops).sort(([a], [b]) => a.localeCompare(b, 'nl', { numeric: true }))
	);
	writeJson(CROPS, sorted);
	writeJson(REJECTED, [...rejected].sort());
	return json({ ok: true, approved: Object.keys(sorted).length, rejected: rejected.size });
}
