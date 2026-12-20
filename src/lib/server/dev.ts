import { error } from '@sveltejs/kit';
import { dev } from '$app/env';

export function devOnly() {
	if (!dev) error(404, 'Not Found');
}
