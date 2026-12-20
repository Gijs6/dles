<script lang="ts">
	import { useGame } from '#lib/ui/context.ts';

	let {
		data
	}: {
		data: {
			width: number;
			height: number;
			cols: number;
			rows: number;
			label: string;
			tiles: { i: number; src: string }[];
		};
	} = $props();

	const { href } = useGame();

	const shown = $derived(new Map(data.tiles.map((t) => [t.i, t.src])));
	const cells = $derived(Array.from({ length: data.cols * data.rows }, (_, i) => i));
</script>

<figure
	class="binas-tiles"
	style:--ratio="{data.width} / {data.height}"
	style:--aspect={data.width / data.height}
	aria-label={data.label}
>
	<div class="binas-tiles__grid" style:--cols={data.cols} style:--rows={data.rows}>
		{#each cells as i (i)}
			{@const src = shown.get(i)}
			<span class="binas-tiles__cell" class:binas-tiles__cell--open={src}>
				{#if src}<img class="binas-tiles__image" src={href(src)} alt="" />{/if}
			</span>
		{/each}
	</div>
	<figcaption class="visually-hidden">
		{data.tiles.length} van de {cells.length} stukjes zichtbaar
	</figcaption>
</figure>

<style>
	.binas-tiles {
		position: relative;
		width: min(100%, calc(44vh * var(--aspect)));
		aspect-ratio: var(--ratio);
		margin: 0 auto;
		overflow: hidden;
		border-radius: var(--radius);
		background: var(--image-bg);
	}

	.binas-tiles__grid {
		display: grid;
		grid-template-columns: repeat(var(--cols), 1fr);
		grid-template-rows: repeat(var(--rows), 1fr);
		width: 100%;
		height: 100%;
	}

	.binas-tiles__cell {
		position: relative;
		background: color-mix(in srgb, var(--main) 16%, var(--card));
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--main) 28%, var(--card));
	}

	.binas-tiles__cell--open {
		background: var(--image-bg);
		box-shadow: none;
	}

	.binas-tiles__image {
		display: block;
		width: 100%;
		height: 100%;
	}
</style>
