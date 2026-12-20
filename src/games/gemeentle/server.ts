import { gameUrl } from '#lib/config.ts';
import { dayNumber } from '#lib/day.ts';
import { gemeenten, type Gemeente } from '#lib/server/datasets.ts';
import { ImageCache } from '#lib/server/images.ts';
import { dataDir } from '#lib/server/paths.ts';
import { GuessPuzzle, hint } from '#lib/server/puzzles/guess.ts';
import { cycle, nth, seed } from '#lib/server/schedule.ts';
import config from './config.ts';

let schedule: Gemeente[] | null = null;

function answer(date: string): Gemeente {
	schedule ??= cycle(gemeenten, seed());
	return nth(schedule, dayNumber(config.epoch, date));
}

export default [
	new GuessPuzzle(config, config.puzzles[0], {
		entries: gemeenten,
		answer,
		value: (g) => g.name,
		mask: true,
		imageCache: new ImageCache({
			dir: dataDir('gemeentle', 'images'),
			userAgent: `Gemeentle/3.0 (${gameUrl(config)})`,
			maxAge: 7 * 86_400
		}),
		hints: (g) => [
			hint.images(
				'Vlag en wapen',
				{ slot: 'vlag', url: g.vlag, alt: 'Vlag van de gemeente' },
				{ slot: 'wapen', url: g.wapen, alt: 'Gemeentewapen' }
			),
			hint.fact('Burgemeester', g.burgemeester),
			hint.facts(['Inwoners', g.inwoners], ['Oppervlakte', g.oppervlakte, 'km²']),
			hint.fact('Provincie', g.provincie),
			hint.image('Kaart', { slot: 'kaart', url: g.kaart, alt: 'Kaart van de gemeente' }),
			hint.list('Buurgemeenten', g.buren)
		]
	})
];
