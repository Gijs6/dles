import type { GameUi } from '#lib/ui/context.ts';
import BinasReveal from './BinasReveal.svelte';
import BinasTiles from './BinasTiles.svelte';
import BinasTitle from './BinasTitle.svelte';

export default {
	components: {
		'binas-tiles': BinasTiles,
		'binas-title': BinasTitle,
		'binas-reveal': BinasReveal
	}
} satisfies GameUi;
