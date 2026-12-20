import { defineGame } from '#lib/config.ts';

export default defineGame({
	id: 'reistijdle',
	name: 'Reistijdle',
	domain: 'reistijdle.gijs6.nl',
	lang: 'nl',
	description: 'Hoe lang duurt de treinrit?',
	epoch: '2026-12-11',
	main: '#a3194f',
	accent: '#2ec4d6',
	legacyStorageKeys: [],
	puzzles: [
		{
			key: '',
			id: 'reistijdle',
			variant: null,
			kind: 'estimate',
			rounds: 5,
			countdown: 'Volgende ritten over',
			text: {
				question: 'Hoe lang duurt de snelste reis?'
			}
		}
	]
});
