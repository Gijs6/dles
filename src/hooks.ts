import type { Reroute } from '@sveltejs/kit/hooks';
import { findGameByHost } from '#games/config.ts';

export const reroute: Reroute = ({ url }) => {
	const game = findGameByHost(url.host);
	if (game) return `/${game.id}${url.pathname === '/' ? '' : url.pathname}`;
};
