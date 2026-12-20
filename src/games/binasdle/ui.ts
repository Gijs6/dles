import type { GameUi } from '#lib/ui/context.ts';
import BinasReveal from './BinasReveal.svelte';
import BinasTiles from './BinasTiles.svelte';
import Help from './Help.svelte';

export default {
	help: Help,
	components: {
		'binas-tiles': BinasTiles,
		'binas-reveal': BinasReveal
	}
} satisfies GameUi;
