import type { Puzzle } from '#lib/server/puzzles/puzzle.ts';
import gemeentle from './gemeentle/server.ts';
import inwonerdle from './inwonerdle/server.ts';
import reizigerdle from './reizigerdle/server.ts';
import reistijdle from './reistijdle/server.ts';
import unicodle from './unicodle/server.ts';
import binasdle from './binasdle/server.ts';

export const PUZZLES: Record<string, Puzzle[]> = {
	gemeentle,
	inwonerdle,
	reizigerdle,
	reistijdle,
	unicodle,
	binasdle
};
