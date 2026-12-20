<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import type { Day } from '#lib/board.ts';
	import { puzzleLabel, type PuzzleConfig } from '#lib/config.ts';
	import { today } from '#lib/day.ts';
	import { useGame } from '#lib/ui/context.ts';
	import ChainPlay from '#lib/ui/play/ChainPlay.svelte';
	import EstimatePlay from '#lib/ui/play/EstimatePlay.svelte';
	import GuessPlay from '#lib/ui/play/GuessPlay.svelte';
	import OrderPlay from '#lib/ui/play/OrderPlay.svelte';
	import { Play } from '#lib/ui/play/play.svelte.ts';
	import { settings } from '#lib/ui/settings.svelte.ts';

	let { puzzle, day }: { puzzle: PuzzleConfig; day: Day } = $props();

	const { game, t, base, stores } = useGame();

	const play = $derived(new Play(base, stores[puzzle.key], day));

	const title = $derived(
		`${[day.isToday ? t.today : `#${day.number}`, puzzleLabel(puzzle)].filter(Boolean).join(' ')} - ${game.name}`
	);

	$effect(() => {
		const check = () => {
			if (document.visibilityState === 'visible' && today() !== day.today) invalidateAll();
		};
		document.addEventListener('visibilitychange', check);
		return () => document.removeEventListener('visibilitychange', check);
	});
</script>

<svelte:head>
	<title>{title}</title>
</svelte:head>

{#key `${puzzle.key}:${day.date}`}
	{#if puzzle.kind === 'guess'}
		<GuessPlay {day} {puzzle} {play} extra={settings.extraNames} />
	{:else if puzzle.kind === 'chain'}
		<ChainPlay {day} {puzzle} {play} />
	{:else if puzzle.kind === 'order'}
		<OrderPlay {day} {puzzle} {play} />
	{:else}
		<EstimatePlay {day} {puzzle} {play} />
	{/if}
{/key}
