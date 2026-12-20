<script lang="ts">
	import { useGame } from '#lib/ui/context.ts';

	let { data }: { data: { src: string; label: string } } = $props();

	const { href } = useGame();
</script>

<div class="unicode-glyph">
	<span
		class="unicode-glyph__glyph"
		role="img"
		aria-label={data.label}
		style:--src="url('{href(data.src)}')"
	></span>
</div>

<style>
	.unicode-glyph {
		display: grid;
		place-items: center;
		height: 156px;
	}

	.unicode-glyph__glyph {
		width: 104px;
		height: 104px;
		background: var(--ink);
		mask: var(--src) center / contain no-repeat;
	}

	@media (min-width: 768px) {
		.unicode-glyph {
			height: 176px;
		}

		.unicode-glyph__glyph {
			width: 136px;
			height: 136px;
		}
	}
</style>
