import { defineGame, type PuzzleConfig } from '#lib/config.ts';

export const LEVELS = ['easy', 'medium', 'hard'] as const;

export type Level = (typeof LEVELS)[number];

const LABEL: Record<Level, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

const name = (level: Level): PuzzleConfig => ({
	key: `name/${level}`,
	id: `unicodle-name-${level}`,
	variant: { mode: 'Name', level: LABEL[level] },
	kind: 'guess',
	max: 6,
	countdown: 'Next puzzle in',
	text: {
		label: 'Unicode name',
		submit: 'Guess',
		invalid: 'Not a character in this pool. Pick a name from the list.',
		duplicate: 'You already guessed that one.',
		noResults: 'No character found',
		reveal: 'The character'
	}
});

const pick = (level: Level): PuzzleConfig => ({
	key: `pick/${level}`,
	id: `unicodle-pick-${level}`,
	variant: { mode: 'Pick', level: LABEL[level] },
	kind: 'guess',
	max: 3,
	countdown: 'Next puzzle in',
	text: {
		label: 'Option',
		submit: 'Pick',
		invalid: 'That is not one of the options.',
		duplicate: 'You already picked that one.',
		reveal: 'The character'
	}
});

export default defineGame({
	id: 'unicodle',
	name: 'Unicodle',
	domain: 'unicodle.gijs6.nl',
	lang: 'en',
	description: 'Name the Unicode character',
	epoch: '2026-12-11',
	main: '#33434c',
	accent: '#ffd25e',
	legacyStorageKeys: [],
	puzzles: [...LEVELS.map(name), ...LEVELS.map(pick)]
});
