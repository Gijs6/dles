import { stations } from '#lib/server/datasets.ts';
import { ChainPuzzle } from '#lib/server/puzzles/chain.ts';
import { seed } from '#lib/server/schedule.ts';
import config from './config.ts';

export default [
	new ChainPuzzle(config, config.puzzles[0], {
		seed: () => seed('reizigersle'),
		entries: stations,
		name: (s) => s.name,
		value: (s) => s.reizigers
	})
];
