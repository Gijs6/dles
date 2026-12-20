import { defineGame } from '#lib/config.ts';

export default defineGame({
	id: 'reizigersle',
	name: 'Reizigersle',
	domain: 'reizigersle.gijs6.nl',
	lang: 'nl',
	description: 'Meer of minder reizigers?',
	main: '#5a3d2e',
	accent: '#ffc83d',
	legacyStorageKeys: [],
	puzzles: [
		{
			key: '',
			id: 'reizigersle',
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
