import { defineGame } from '#lib/config.ts';

export default defineGame({
	id: 'gemeentle',
	name: 'Gemeentle',
	domain: 'gemeentle.gijs6.nl',
	lang: 'nl',
	description: 'Raad de gemeente',
	epoch: '2026-05-28',
	main: '#1d5c46',
	accent: '#ffb238',
	legacyStorageKeys: ['gemeentle_stats', 'gemeentle_history'],
	puzzles: [
		{
			key: '',
			id: 'gemeentle',
			variant: null,
			kind: 'guess',
			max: 6,
			countdown: 'Volgende gemeente over',
			text: {
				label: 'Welke gemeente?',
				submit: 'Raad',
				invalid: 'Geen geldige gemeente. Kies een naam uit de lijst.',
				duplicate: 'Je hebt deze gemeente al geraden.',
				noResults: 'Geen gemeente gevonden',
				hints: 'Hints',
				reveal: 'Alle hints'
			}
		}
	]
});
