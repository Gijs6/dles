<script lang="ts">
	import type { Board } from '#lib/board.ts';
	import { puzzleLabel, type PuzzleConfig } from '#lib/config.ts';
	import { shareText } from '#lib/share.ts';
	import { useGame } from './context.ts';
	import CopyButton from './CopyButton.svelte';
	import Countdown from './Countdown.svelte';
	import Icon from './Icon.svelte';

	let {
		puzzle,
		board,
		date,
		isToday
	}: {
		puzzle: PuzzleConfig;
		board: Board;
		date: string;
		isToday: boolean;
	} = $props();

	const { game, t, stores, puzzleHref } = useGame();

	const next = $derived.by(() => {
		const i = game.puzzles.findIndex((p) => p.key === puzzle.key);
		const order = [...game.puzzles.slice(i + 1), ...game.puzzles.slice(0, i)];
		return order.find((p) => !stores[p.key]?.day(date)?.result) ?? null;
	});
</script>

<section class="result" aria-label={t.result}>
	<div class="result__actions">
		<CopyButton text={() => shareText(game, puzzle, board)} label={t.copy} full />
		{#if next}
			<a
				class="button button--secondary button--full"
				href={puzzleHref(next, isToday ? '' : `/${t.path.day}/${date}`)}
			>
				{t.nextPuzzle}: {puzzleLabel(next)}
				<Icon name="next" size={20} stroke={2.4} />
			</a>
		{/if}
	</div>
	{#if isToday}
		<Countdown label={puzzle.countdown} />
	{/if}
</section>

<style>
	.result {
		display: flex;
		flex-direction: column;
		gap: 14px;
		width: 100%;
	}

	.result__actions {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}
</style>
