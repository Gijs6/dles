import { defineGame } from '#lib/config.ts';

export default defineGame({
	id: 'reizigerdle',
	name: 'Reizigerdle',
	domain: 'reizigerdle.gijs6.nl',
	lang: 'nl',
	description: 'Meer of minder reizigers?',
	epoch: '2026-12-11',
	main: '#5a3d2e',
	accent: '#ffc83d',
	legacyStorageKeys: [],
	puzzles: [
		{
			key: '',
			id: 'reizigerdle',
			variant: null,
			kind: 'chain',
			countdown: 'Volgende reeks over',
			text: {
				question: (next, current) => `Heeft ${next} meer of minder reizigers dan ${current}?`,
				unit: 'reizigers per werkdag'
			}
		}
	]
});
