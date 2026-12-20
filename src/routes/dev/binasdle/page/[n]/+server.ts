import { readFile } from 'node:fs/promises';
import { error } from '@sveltejs/kit';
import { devOnly } from '#lib/server/dev.ts';
import { pagePath } from '#games/binasdle/crops.ts';

export async function GET({ params }) {
	devOnly();
	const n = Number(params.n);
	if (!Number.isInteger(n) || n < 1) error(404, 'Not Found');
	const body = await readFile(pagePath(n)).catch(() => error(404, 'Not Found'));
	return new Response(body, { headers: { 'content-type': 'image/jpeg' } });
}
