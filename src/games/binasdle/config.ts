import { defineGame } from '#lib/config.ts';

const code = {
	label: 'Tabelnummer',
	placeholder: 'bijv. 35B3',
	submit: 'Raad',
	invalid: 'Die tabel bestaat niet in de Binas (7e editie).',
	duplicate: 'Die heb je al geraden.',
	hints: 'Hint',
	reveal: 'De tabel'
};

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
			key: 'tegels',
			id: 'binasdle',
			variant: { mode: 'Tegels' },
			kind: 'guess',
			max: 6,
			countdown: 'Volgende tabel over',
			text: { question: 'Welke tabel is dit?', ...code }
		},
		{
			key: 'titel',
			id: 'binasdle-titel',
			variant: { mode: 'Titel' },
			kind: 'guess',
			max: 6,
			countdown: 'Volgende titel over',
			text: { question: 'Welk nummer heeft deze tabel?', ...code }
		},
		{
			key: 'volgorde',
			id: 'binasdle-volgorde',
			variant: { mode: 'Volgorde' },
			kind: 'order',
			max: 5,
			countdown: 'Volgende rij over',
			text: {
				question: 'Zet deze tabellen in de volgorde van de Binas',
				submit: 'Controleer',
				duplicate: 'Die volgorde heb je al geprobeerd.',
				reveal: 'De goede volgorde'
			}
		},
		{
			key: 'eerder',
			id: 'binasdle-eerder',
			variant: { mode: 'Eerder of later' },
			kind: 'chain',
			countdown: 'Volgende reeks over',
			text: {
				question: (next, current) => `Staat ${next} eerder of later in de Binas dan ${current}?`,
				unit: '',
				more: 'Later',
				less: 'Eerder'
			}
		}
	]
});
