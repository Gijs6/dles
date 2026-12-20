<script lang="ts">
	import type { PuzzleConfig } from '#lib/config.ts';
	import Card from '#lib/ui/Card.svelte';
	import { useGame } from '#lib/ui/context.ts';
	import Frame from '#lib/ui/Frame.svelte';

	let { puzzle }: { puzzle: PuzzleConfig } = $props();

	const { t, puzzleHref } = useGame();
</script>

{#snippet hero()}
	<h1 class="hero-title">{t.failed}</h1>
{/snippet}

{#snippet left()}
	<Card>
		<p>{t.unavailable}</p>
		<a
			class="button button--secondary unavailable-page__archive"
			href={puzzleHref(puzzle, `/${t.path.archive}`)}>{t.archive}</a
		>
	</Card>
{/snippet}

<Frame {hero} {left} stats={puzzle.key} />

<style>
	.unavailable-page__archive {
		align-self: flex-start;
	}
</style>
