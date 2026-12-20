import type { Puzzle } from '#lib/server/puzzles/puzzle.ts';
import gemeentle from './gemeentle/server.ts';
import inwonerdle from './inwonerdle/server.ts';
import reizigerdle from './reizigerdle/server.ts';

export const PUZZLES: Record<string, Puzzle[]> = {
	gemeentle,
	inwonerdle,
	reizigerdle,
};
