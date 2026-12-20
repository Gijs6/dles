import { defineGame } from '#lib/config.ts';

export default defineGame({
	id: 'binasdle',
	name: 'Binasdle',
	domain: 'binasdle.gijs6.nl',
	lang: 'nl',
	description: 'Welke Binas-tabel is dit?',
	epoch: '2026-12-11',
	main: '#0e5aa7',
	accent: '#ff7a4d',
	legacyStorageKeys: [],
	puzzles: [
		{
			key: '',
			id: 'binasdle',
			variant: null,
			kind: 'guess',
			max: 6,
			countdown: 'Volgende tabel over',
			text: {
				question: 'Welke tabel is dit?',
				label: 'Tabelnummer',
				placeholder: 'bijv. 35B3',
				submit: 'Raad',
				invalid: 'Die tabel bestaat niet in de Binas (7e editie).',
				duplicate: 'Die heb je al geraden.',
				hints: 'Hint',
				reveal: 'De tabel'
			}
		}
	]
});
