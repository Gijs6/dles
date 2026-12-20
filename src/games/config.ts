import type { GameConfig } from '#lib/config.ts';
import gemeentle from './gemeentle/config.ts';
import bevolkle from './bevolkle/config.ts';
import reizigersle from './reizigersle/config.ts';
import reistijdle from './reistijdle/config.ts';
import unicodle from './unicodle/config.ts';
import binasle from './binasle/config.ts';

export const GAMES: GameConfig[] = [
	gemeentle,
	bevolkle,
	reizigersle,
	reistijdle,
	unicodle,
	binasle
];

export function findGame(id: string): GameConfig | undefined {
	return GAMES.find((game) => game.id === id);
}

export function findGameByHost(host: string): GameConfig | undefined {
	const name = host.split(':')[0].toLowerCase();
	return GAMES.find((game) => game.domain === name);
}
