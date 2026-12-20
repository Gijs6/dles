import type { GameConfig } from '#lib/config.ts';
import gemeentle from './gemeentle/config.ts';
import inwonerdle from './inwonerdle/config.ts';
import reizigerdle from './reizigerdle/config.ts';
import reistijdle from './reistijdle/config.ts';
import unicodle from './unicodle/config.ts';
import binasdle from './binasdle/config.ts';

export const GAMES: GameConfig[] = [
	gemeentle,
	inwonerdle,
	reizigerdle,
	reistijdle,
	unicodle,
	binasdle
];

export function findGame(id: string): GameConfig | undefined {
	return GAMES.find((game) => game.id === id);
}

export function findGameByHost(host: string): GameConfig | undefined {
	const name = host.split(':')[0].toLowerCase();
	return GAMES.find((game) => game.domain === name);
}
