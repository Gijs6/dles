<script lang="ts">
	import type { Board, ChainStep, ChainView, Day } from '#lib/board.ts';
	import type { ChainConfig } from '#lib/config.ts';
	import Card from '#lib/ui/Card.svelte';
	import { useGame } from '#lib/ui/context.ts';
	import DayNav from '#lib/ui/DayNav.svelte';
	import Frame from '#lib/ui/Frame.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import PuzzleNav from '#lib/ui/PuzzleNav.svelte';
	import Result from '#lib/ui/Result.svelte';
	import Verdict from '#lib/ui/Verdict.svelte';
	import ChainTimeline from './ChainTimeline.svelte';
	import type { Play } from './play.svelte.ts';

	let { day, puzzle, play }: { day: Day; puzzle: ChainConfig; play: Play } = $props();

	const { game, t, locale, href, puzzleHref } = useGame();
	const text = $derived(puzzle.text);
	const more = $derived(text.more ?? t.more);
	const less = $derived(text.less ?? t.less);
	const number = $derived(new Intl.NumberFormat(locale));

	const board = $derived(play.board as Board<ChainView>);
	const steps = $derived(board.view.steps);
	const done = $derived(!!board.result);
	const current = $derived(steps.at(-1)!);
	const known = $derived(steps.at(-2)!);
	const shown = $derived(done ? steps : steps.slice(0, -1));
	const score = $derived(steps.filter((s) => s.correct).length);
	const missed = $derived(steps.find((s) => s.correct === false));
	const last = $derived(!done && steps.length > 2 ? steps.at(-2)! : null);
	const capitalize = (word: string) => word[0].toUpperCase() + word.slice(1);

	const question = $derived(
		text
			.question('\u0000', '\u0001')
			.split(/([\u0000\u0001])/)
			.map((part) =>
				part === '\u0000'
					? { name: current.name }
					: part === '\u0001'
						? { name: known.name }
						: { text: part }
			)
	);

	$effect(() => play.sync());
</script>

{#snippet side(step: ChainStep)}
	<figure class="chain-play__side">
		{#if step.src}
			<img class="chain-play__image" src={href(step.src)} alt="" />
		{/if}
		<figcaption class="chain-play__caption">
			<span class="chain-play__side-name">{step.name}</span>
			{#if step.value === null}
				<span class="chain-play__side-value chain-play__side-value--hidden" aria-hidden="true"
					>?</span
				>
				<span class="visually-hidden">{t.unknown}</span>
			{:else}
				<span class="chain-play__side-value">{step.label ?? number.format(step.value)}</span>
			{/if}
			{#if text.unit && !step.label}<span class="chain-play__side-unit">{text.unit}</span>{/if}
		</figcaption>
	</figure>
{/snippet}

{#snippet hero()}
	{#if !day.isToday}<DayNav {day} {puzzle} />{/if}
	<div class="chain-play__hero">
		{#if game.puzzles.length > 1}<PuzzleNav current={puzzle.key} date={day.date} />{/if}
		<h1 class="hero-title chain-play__question">
			{#each question as part, i (i)}{#if 'name' in part}<b class="chain-play__name">{part.name}</b
					>{:else}{part.text}{/if}{/each}
		</h1>
		<div class="chain-play__sides">
			{@render side(known)}
			<span class="chain-play__divider" aria-hidden="true"></span>
			{@render side(current)}
		</div>
	</div>
{/snippet}

{#snippet status()}
	{#if missed}
		<Verdict tone="poor" points={score} unit={t.unitStreak} title="{capitalize(t.bad)}!" final />
	{:else if done}
		<Verdict tone="top" points={score} title={t.unitStreak} final />
	{:else if last}
		<Verdict tone="top" points={score} unit={t.unitStreak} title="{capitalize(t.good)}!" />
	{:else}
		<Verdict tone="neutral" points={score} title={t.unitStreak} />
	{/if}
{/snippet}

{#snippet left()}
	<Card title={done ? t.wholeChain : null} label={t.yourChain}>
		<ChainTimeline steps={shown} unit={text.unit} {more} {less} fresh={play.fresh} />
	</Card>
{/snippet}

{#snippet action()}
	{#if done}
		<Result {puzzle} {board} date={day.date} isToday={day.isToday} />
	{:else}
		{@render bar()}
	{/if}
{/snippet}

{#snippet bar()}
	<div class="chain-play__controls">
		{#if play.error}<p class="form-error" role="alert">{t.network}</p>{/if}
		<div class="chain-play__buttons">
			<button
				type="button"
				class="button button--full"
				aria-disabled={play.pending || undefined}
				onclick={() => play.move('more')}
			>
				<Icon name="up" size={20} stroke={2.4} />{more}
			</button>
			<button
				type="button"
				class="button button--full"
				aria-disabled={play.pending || undefined}
				onclick={() => play.move('less')}
			>
				<Icon name="down" size={20} stroke={2.4} />{less}
			</button>
		</div>
	</div>
{/snippet}

<Frame
	{hero}
	{status}
	{action}
	{left}
	{done}
	archive={puzzleHref(puzzle, `/${t.path.archive}`)}
	stats={puzzle.key}
/>

<style>
	.chain-play__hero {
		display: flex;
		flex-direction: column;
		gap: 18px;
	}

	.chain-play__question {
		font-weight: 500;
	}

	.chain-play__name {
		font-weight: 700;
	}

	.chain-play__sides {
		display: flex;
		align-items: stretch;
		gap: 16px;
	}

	.chain-play__divider {
		width: 2px;
		border-radius: 1px;
		background: var(--on-band-line);
	}

	.chain-play__side {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
		margin: 0;
	}

	.chain-play__caption {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.chain-play__image {
		width: min(100%, 320px);
		aspect-ratio: 1;
		margin-bottom: 8px;
		border-radius: var(--radius);
		background: var(--image-bg);
		object-fit: cover;
		object-position: top;
	}

	.chain-play__side-name {
		font-size: 15px;
		font-weight: 600;
		color: var(--on-band-muted);
	}

	.chain-play__side-value {
		font-size: 30px;
		font-weight: 700;
		line-height: 1.1;
		letter-spacing: -0.02em;
	}

	.chain-play__side-value--hidden {
		color: var(--accent);
	}

	.chain-play__side-unit {
		font-size: 12px;
		color: var(--on-band-muted);
	}

	.chain-play__controls {
		display: flex;
		flex-direction: column;
		gap: 8px;
		width: 100%;
	}

	.chain-play__buttons {
		display: flex;
		gap: 14px;
	}

	@media (min-width: 768px) {
		.chain-play__side-value {
			font-size: 36px;
		}
	}
</style>
