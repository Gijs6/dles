import type { Handle, HandleServerError, ServerInit } from '@sveltejs/kit/hooks';
import { building, dev } from '$app/env';
import { registerProcessErrors, report, setVersion } from '#lib/server/errors.ts';
import { startWarmers } from '#lib/server/warmers.ts';
import { findGame } from '#games/config.ts';

declare const __APP_BUILD__: string;

const STALE_COOKIES = ['session'];

export const init: ServerInit = () => {
	setVersion('dles', __APP_BUILD__);
	registerProcessErrors();
	if (!building && !dev) startWarmers();
};

export const handle: Handle = ({ event, resolve }) => {
	for (const name of STALE_COOKIES) {
		if (event.cookies.get(name) !== undefined) event.cookies.delete(name, { path: '/' });
	}
	const lang = findGame(event.params.game ?? '')?.lang ?? 'nl';
	return resolve(event, { transformPageChunk: ({ html }) => html.replace('%lang%', lang) });
};

export const handleError: HandleServerError = ({ kind, error, event }) => {
	if (kind === 'unknown') report(error, 'request', event);
};
