import { defineGame } from '#lib/config.ts';

export default defineGame({
	id: 'inwonerdle',
	name: 'Inwonerdle',
	domain: 'inwonerdle.gijs6.nl',
	lang: 'nl',
	description: 'Meer of minder inwoners?',
	epoch: '2026-12-11',
	main: '#2b3a8f',
	accent: '#ff7a4d',
	legacyStorageKeys: [],
	puzzles: [
		{
			key: '',
			id: 'inwonerdle',
			variant: null,
			kind: 'chain',
			countdown: 'Volgende reeks over',
			text: {
				question: (next, current) => `Heeft ${next} meer of minder inwoners dan ${current}?`,
				unit: 'inwoners'
			}
		}
	]
});
