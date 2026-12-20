import { dev } from '$app/env';
import { gameUrl } from '#lib/config.ts';
import { GAMES } from '#games/config.ts';

export function load() {
	return {
		games: GAMES.map((g) => ({
			id: g.id,
			name: g.name,
			main: g.main,
			description: g.description,
			href: dev ? `/${g.id}` : gameUrl(g)
		}))
	};
}
