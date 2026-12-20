import type { Puzzle } from '#lib/server/puzzles/puzzle.ts';
import gemeentle from './gemeentle/server.ts';
import bevolkle from './bevolkle/server.ts';
import reizigersle from './reizigersle/server.ts';
import reistijdle from './reistijdle/server.ts';
import unicodle from './unicodle/server.ts';
import binasle from './binasle/server.ts';

export const PUZZLES: Record<string, Puzzle[]> = {
	gemeentle,
	bevolkle,
	reizigersle,
	reistijdle,
	unicodle,
	binasle
};
