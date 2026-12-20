import type { GameUi } from '#lib/ui/context.ts';
import Help from './Help.svelte';
import UnicodeGlyph from './UnicodeGlyph.svelte';
import UnicodeName from './UnicodeName.svelte';
import UnicodeReveal from './UnicodeReveal.svelte';

export default {
	help: Help,
	components: {
		'unicode-glyph': UnicodeGlyph,
		'unicode-name': UnicodeName,
		'unicode-reveal': UnicodeReveal
	}
} satisfies GameUi;
