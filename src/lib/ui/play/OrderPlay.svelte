<script lang="ts">
	import { flip } from 'svelte/animate';
	import {
		dndzone,
		setAriaStrings,
		SHADOW_ITEM_MARKER_PROPERTY_NAME as SHADOW,
		type DndEvent
	} from 'svelte-dnd-action';
	import type { Board, Day, OrderItem, OrderView, Outcome } from '#lib/board.ts';
	import type { OrderConfig } from '#lib/config.ts';
	import Card from '#lib/ui/Card.svelte';
	import { useGame } from '#lib/ui/context.ts';
	import DayNav from '#lib/ui/DayNav.svelte';
	import Dots from '#lib/ui/Dots.svelte';
	import Frame from '#lib/ui/Frame.svelte';
	import PuzzleNav from '#lib/ui/PuzzleNav.svelte';
	import Result from '#lib/ui/Result.svelte';
	import { outcomeTone } from '#lib/ui/tones.ts';
	import Verdict from '#lib/ui/Verdict.svelte';
	import OrderCard from './OrderCard.svelte';
	import type { Play } from './play.svelte.ts';

	type Row = OrderItem & { [SHADOW]?: boolean };

	const FLIP_MS = 180;

	let { day, puzzle, play }: { day: Day; puzzle: OrderConfig; play: Play } = $props();

	const { game, t, puzzleHref } = useGame();
	const text = $derived(puzzle.text);

	const board = $derived(play.board as Board<OrderView>);
	const view = $derived(board.view);
	const result = $derived(board.result);
	const done = $derived(!!result);
	const last = $derived(view.attempts.at(-1) ?? null);
	const cards = $derived(new Map(view.items.map((item) => [item.id, item])));

	let arranged = $state<string[] | null>(null);
	let dragged = $state<Row[] | null>(null);
	const order = $derived(arranged ?? last?.order ?? view.items.map((item) => item.id));
	const rows: Row[] = $derived(dragged ?? order.map((id) => cards.get(id)!));

	const placed = $derived(last?.correct.filter(Boolean).length ?? 0);
	const marks = $derived(
		view.attempts.map((a) => `tone-${a.correct.every(Boolean) ? 'top' : 'poor'}`)
	);

	const progressLabel = $derived(
		!result
			? t.triesUsed(view.attempts.length, view.max)
			: result.won
				? t.solvedIn(view.attempts.length)
				: t.notSolved
	);

	const errors = $derived({
		invalid: t.network,
		duplicate: text.duplicate,
		finished: t.network,
		network: t.network
	});

	function outcome(id: string, position: number): Outcome | null {
		if (last?.order[position] !== id) return null;
		return last.correct[position] ? 'hit' : 'miss';
	}

	function consider(event: CustomEvent<DndEvent<Row>>) {
		dragged = event.detail.items;
	}

	function finalize(event: CustomEvent<DndEvent<Row>>) {
		dragged = null;
		arranged = event.detail.items.map((row) => row.id);
	}

	async function submit() {
		if (await play.move(order.join(','))) arranged = null;
	}

	$effect(() => {
		setAriaStrings({
			dragStarted: ({ itemLabel, position, count }) => t.dragStarted(itemLabel, position, count),
			movedToPosition: ({ itemLabel, position, count }) => t.dragMoved(itemLabel, position, count),
			movedToZoneStart: ({ itemLabel, count }) => t.dragMoved(itemLabel, 1, count),
			movedToZoneEnd: ({ itemLabel, count }) => t.dragMoved(itemLabel, count, count),
			dropped: ({ itemLabel, position, count }) => t.dragDropped(itemLabel, position, count),
			zoneActiveInstruction: t.dragInstruction
		});
		return () => setAriaStrings(null);
	});

	$effect(() => play.sync());
</script>

{#snippet hero()}
	{#if !day.isToday}<DayNav {day} {puzzle} />{/if}
	<div class="order-play__hero">
		{#if game.puzzles.length > 1}<PuzzleNav current={puzzle.key} date={day.date} />{/if}
		<h1 class="hero-title">{text.question}</h1>
	</div>
{/snippet}

{#snippet axis()}
	<p class="order-play__axis" aria-hidden="true">
		{t.orderFirst}<span class="order-play__arrow"></span>{t.orderLast}
	</p>
{/snippet}

{#snippet stage()}
	{#if view.solution}
		<h2 class="order-play__heading">{text.reveal}</h2>
		{@render axis()}
		<ol class="order-play__list">
			{#each view.solution as answer, i (answer.code)}
				{@const hit = last?.correct[i] ?? false}
				<li class="order-play__item tone-{hit ? 'top' : 'poor'}">
					<OrderCard card={answer} code={answer.code} outcome={hit ? 'hit' : 'miss'} />
				</li>
			{/each}
		</ol>
	{:else}
		{@render axis()}
		<ol
			class="order-play__list"
			aria-label={text.question}
			use:dndzone={{
				items: rows,
				flipDurationMs: FLIP_MS,
				dragDisabled: play.pending,
				delayTouchStart: true,
				dropTargetStyle: {},
				zoneTabIndex: -1
			}}
			onconsider={consider}
			onfinalize={finalize}
		>
			{#each rows as row, i (row.id)}
				{@const placement = outcome(row.id, i)}
				<li
					class="order-play__item order-play__item--movable tone-{placement
						? outcomeTone(placement)
						: 'neutral'}"
					class:order-play__item--shadow={row[SHADOW]}
					data-is-dnd-shadow-item-hint={row[SHADOW]}
					aria-label={placement
						? `${row.title}, ${placement === 'hit' ? t.good : t.bad}`
						: row.title}
					animate:flip={{ duration: FLIP_MS }}
				>
					<OrderCard card={row} outcome={placement} />
				</li>
			{/each}
		</ol>
	{/if}
{/snippet}

{#snippet progress()}
	<Dots {marks} max={view.max} label={progressLabel} />
{/snippet}

{#snippet status()}
	{#if result}
		<Verdict
			final
			tone={result.won ? 'top' : 'poor'}
			title={result.won ? t.won : t.lost}
			text={result.won ? t.inTries(view.attempts.length) : t.inPlace(placed, order.length)}
			{progress}
		/>
	{:else if last}
		<Verdict tone="poor" title={t.inPlace(placed, order.length)} {progress} />
	{:else}
		<Verdict tone="neutral" {progress} />
	{/if}
{/snippet}

{#snippet action()}
	{#if result}
		<Result {puzzle} {board} date={day.date} isToday={day.isToday} />
	{:else}
		<div class="order-play__submit">
			{#if play.error}<p class="form-error" role="alert">{errors[play.error]}</p>{/if}
			<button
				type="button"
				class="button order-play__button"
				aria-disabled={play.pending || undefined}
				onclick={submit}
			>
				{text.submit}
			</button>
		</div>
	{/if}
{/snippet}

{#snippet moves()}
	{#if view.attempts.length}
		<Card label={t.attempts}>
			<ol class="order-play__attempts">
				{#each view.attempts as attempt, n (n)}
					<li class="order-play__attempt">
						{t.attempt(n + 1)}
						<span class="order-play__squares" aria-hidden="true">
							{#each attempt.correct as hit, j (j)}
								<span class="order-play__square tone-{hit ? 'top' : 'poor'}"></span>
							{/each}
						</span>
						<span class="visually-hidden"
							>{t.inPlace(attempt.correct.filter(Boolean).length, attempt.correct.length)}</span
						>
					</li>
				{/each}
			</ol>
		</Card>
	{/if}
{/snippet}

<Frame
	{hero}
	{stage}
	{status}
	{action}
	{moves}
	{done}
	wide
	archive={puzzleHref(puzzle, `/${t.path.archive}`)}
	stats={puzzle.key}
/>

<style>
	.order-play__hero {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 16px;
		padding-top: 4px;
	}

	.order-play__heading {
		margin: 0 0 12px;
		font-size: 17px;
	}

	.order-play__axis {
		display: flex;
		align-items: center;
		gap: 10px;
		margin: 0 0 10px;
		font-size: 13px;
		font-weight: 600;
		color: var(--muted);
	}

	.order-play__arrow {
		flex: 1;
		height: 8px;
		background: currentColor;
		clip-path: polygon(
			0 3px,
			calc(100% - 8px) 3px,
			calc(100% - 8px) 0,
			100% 50%,
			calc(100% - 8px) 100%,
			calc(100% - 8px) 5px,
			0 5px
		);
	}

	.order-play__list {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 8px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.order-play__item {
		min-width: 0;
		padding: 6px;
		border-radius: var(--radius);
		background: var(--chip);

		&.tone-top,
		&.tone-poor {
			box-shadow: inset 0 0 0 2px var(--tone);
		}

		&.tone-top {
			background: var(--tone-soft);
		}
	}

	.order-play__item--movable {
		cursor: grab;
		touch-action: pan-y;
		user-select: none;
		-webkit-touch-callout: none;

		&:focus-visible {
			outline: 2px solid var(--main-text);
			outline-offset: 2px;
		}
	}

	.order-play__item--shadow {
		opacity: 0.35;
	}

	.order-play__submit {
		display: flex;
		flex-direction: column;
		gap: 8px;
		width: 100%;
	}

	.order-play__button {
		width: 100%;
	}

	.order-play__attempts {
		display: flex;
		flex-direction: column;
		gap: 8px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.order-play__attempt {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		font-size: 14px;
		color: var(--muted);
	}

	.order-play__squares {
		display: flex;
		gap: 4px;
	}

	.order-play__square {
		width: 18px;
		height: 18px;
		border-radius: 4px;
		background: var(--tone);
	}

	@media (min-width: 1100px) {
		.order-play__list {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
	}
</style>
