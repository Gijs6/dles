import type { GameUi } from '#lib/ui/context.ts';
import UnicodeGlyph from './UnicodeGlyph.svelte';
import UnicodeName from './UnicodeName.svelte';
import UnicodeReveal from './UnicodeReveal.svelte';

export default {
	components: {
		'unicode-glyph': UnicodeGlyph,
		'unicode-name': UnicodeName,
		'unicode-reveal': UnicodeReveal
	}
} satisfies GameUi;
