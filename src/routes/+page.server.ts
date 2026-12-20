import { devOnly } from '#lib/server/dev.ts';
import { GAMES } from '#games/config.ts';

export function load() {
	devOnly();
	return {
		games: GAMES.map((g) => ({ id: g.id, name: g.name, main: g.main, description: g.description }))
	};
}
