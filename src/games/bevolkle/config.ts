import { defineGame } from '#lib/config.ts';

export default defineGame({
	id: 'bevolkle',
	name: 'Bevolkle',
	domain: 'bevolkle.gijs6.nl',
	lang: 'nl',
	description: 'Meer of minder inwoners?',
	main: '#2b3a8f',
	accent: '#ff7a4d',
	legacyStorageKeys: [],
	puzzles: [
		{
			key: '',
			id: 'bevolkle',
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
