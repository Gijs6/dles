<script lang="ts">
	import type { Board, Day, EstimateView } from '#lib/board.ts';
	import type { EstimateConfig } from '#lib/config.ts';
	import Card from '#lib/ui/Card.svelte';
	import { useGame } from '#lib/ui/context.ts';
	import DayNav from '#lib/ui/DayNav.svelte';
	import Dots from '#lib/ui/Dots.svelte';
	import Frame from '#lib/ui/Frame.svelte';
	import Result from '#lib/ui/Result.svelte';
	import { pointsTone } from '#lib/ui/tones.ts';
	import Verdict from '#lib/ui/Verdict.svelte';
	import type { Play } from './play.svelte.ts';
	import RoundList from './RoundList.svelte';

	let { day, puzzle, play }: { day: Day; puzzle: EstimateConfig; play: Play } = $props();

	const SLIDER_MAX = 300;

	const { t, puzzleHref } = useGame();
	const text = $derived(puzzle.text);

	const board = $derived(play.board as Board<EstimateView>);
	const rounds = $derived(board.view.rounds);
	const done = $derived(!!board.result);
	const index = $derived(rounds.findIndex((r) => r.guess === null));
	const current = $derived(index >= 0 ? rounds[index] : rounds.at(-1)!);
	const total = $derived(rounds.reduce((sum, r) => sum + (r.points ?? 0), 0));
	const max = $derived(rounds.length * 100);

	let minutes = $state(60);

	function slide(event: Event) {
		minutes = Number((event.target as HTMLInputElement).value);
	}

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		await play.move(String(minutes));
	}

	const hours = (m: number) => (m >= 60 ? t.hoursMinutes(Math.floor(m / 60), m % 60) : '');

	const played = $derived(rounds.filter((r) => r.guess !== null));
	const last = $derived(played.length ? played.at(-1)! : null);

	$effect(() => play.sync());
</script>

{#snippet hero()}
	{#if !day.isToday}<DayNav {day} {puzzle} />{/if}
	<div class="estimate-play__hero">
		<h1 class="estimate-play__stops">
			<span class="estimate-play__stop"
				><span class="estimate-play__dot estimate-play__dot--filled" aria-hidden="true"
				></span>{current.from}</span
			>
			<span class="estimate-play__track" aria-hidden="true"></span>
			<span class="visually-hidden">{t.routeTo}</span>
			<span class="estimate-play__stop"
				><span class="estimate-play__dot" aria-hidden="true"></span>{current.to}</span
			>
		</h1>
		{#if current.km != null}<span class="estimate-play__distance">{t.distance(current.km)}</span
			>{/if}
	</div>
{/snippet}

{#snippet status()}
	{#if done}
		<Verdict
			tone={pointsTone(total / rounds.length)}
			points={total}
			unit={t.unitPoints}
			title={t.verdict(Math.round(total / rounds.length))}
			text="{t.pointsOf(max)} {t.unitPoints}"
			final
			{progress}
		/>
	{:else if last && last.points !== null && last.guess !== null && last.actual !== null}
		<Verdict
			tone={pointsTone(last.points)}
			points={last.points}
			unit={t.unitPoints}
			title={t.verdict(last.points)}
			text={t.offBy(Math.abs(last.guess - last.actual), last.guess > last.actual)}
			{progress}
		/>
	{:else}
		<Verdict tone="neutral" points={0} unit={t.unitPoints} title={t.unitPoints} {progress} />
	{/if}
{/snippet}

{#snippet action()}
	{#if done}
		<Result {puzzle} {board} date={day.date} isToday={day.isToday} />
	{:else}
		{@render bar()}
	{/if}
{/snippet}

{#snippet left()}
	{#if played.length}
		<Card title={done ? t.routes : t.ridesDone}>
			{#snippet aside()}
				<span class="estimate-play__total"
					><b class="estimate-play__total-value tabular">{total}</b> {t.pointsOf(max)}</span
				>
			{/snippet}
			<RoundList rounds={played} routes={done} />
		</Card>
	{/if}
{/snippet}

{#snippet bar()}
	<form class="estimate-play__form" onsubmit={submit} novalidate>
		{#if play.error}<p class="form-error" role="alert">{t.network}</p>{/if}
		<label class="estimate-play__question" for="estimate">{text.question}</label>
		<input
			id="estimate"
			class="estimate-play__slider"
			type="range"
			min="1"
			max={SLIDER_MAX}
			value={Math.min(minutes, SLIDER_MAX)}
			oninput={slide}
			aria-valuetext="{minutes} {t.minutes.toLowerCase()}{hours(minutes)
				? ` (${hours(minutes)})`
				: ''}"
			style:--fill="{(Math.min(minutes, SLIDER_MAX) / SLIDER_MAX) * 100}%"
		/>
		<div class="estimate-play__scale">
			<span>0 {t.minutesShort}</span><span>{t.sliderEnd}</span>
		</div>
		<div class="estimate-play__row">
			<p class="estimate-play__readout">
				<span class="estimate-play__value tabular">{minutes}</span>
				<span class="estimate-play__unit"
					>{t.minutes.toLowerCase()}{hours(minutes) ? ` (${hours(minutes)})` : ''}</span
				>
			</p>
			<button type="submit" class="button" aria-disabled={play.pending || undefined}
				>{t.submit}</button
			>
		</div>
	</form>
{/snippet}

{#snippet progress()}
	<Dots
		marks={played.map((r) => `tone-${pointsTone(r.points ?? 0)}`)}
		max={rounds.length}
		label={t.ride(Math.min(played.length + 1, rounds.length), rounds.length)}
	/>
{/snippet}

<Frame
	{hero}
	{status}
	{action}
	{done}
	left={played.length ? left : undefined}
	archive={puzzleHref(puzzle, `/${t.path.archive}`)}
	stats={puzzle.key}
/>

<style>
	.estimate-play__hero {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	.estimate-play__stops {
		display: flex;
		flex-direction: column;
		font-size: 22px;
		font-weight: 700;
		letter-spacing: -0.01em;
	}

	.estimate-play__stop {
		display: flex;
		align-items: center;
		gap: 12px;
	}

	.estimate-play__dot {
		flex: none;
		width: 14px;
		height: 14px;
		border: 3px solid var(--on-band);
		border-radius: 50%;
	}

	.estimate-play__dot--filled {
		background: var(--on-band);
	}

	.estimate-play__track {
		width: 3px;
		height: 18px;
		margin-left: 5.5px;
		background: var(--on-band-line);
	}

	.estimate-play__slider {
		width: 100%;
		height: 40px;
		margin: 0;
		background: none;
		appearance: none;
		cursor: pointer;

		&::-webkit-slider-runnable-track {
			height: 4px;
			border-radius: 2px;
			background: linear-gradient(to right, var(--main-text) var(--fill), var(--tint) var(--fill));
		}

		&::-moz-range-track {
			height: 4px;
			border-radius: 2px;
			background: linear-gradient(to right, var(--main-text) var(--fill), var(--tint) var(--fill));
		}

		&::-webkit-slider-thumb {
			appearance: none;
			width: 24px;
			height: 24px;
			margin-top: -10px;
			border: 0;
			border-radius: 50%;
			background: var(--accent);
			box-shadow: var(--shadow-button);
		}

		&::-moz-range-thumb {
			width: 24px;
			height: 24px;
			border: 0;
			border-radius: 50%;
			background: var(--accent);
			box-shadow: var(--shadow-button);
		}
	}

	.estimate-play__scale {
		display: flex;
		justify-content: space-between;
		margin-top: -6px;
		font-size: 12px;
		color: var(--muted);
	}

	.estimate-play__readout {
		display: flex;
		align-items: baseline;
		gap: 8px;
	}

	.estimate-play__value {
		font-size: 32px;
		font-weight: 700;
		color: var(--main-text);
	}

	.estimate-play__unit {
		font-size: 15px;
		color: var(--muted);
	}

	.estimate-play__total {
		font-size: 14px;
		color: var(--muted);
	}

	.estimate-play__total-value {
		font-size: 18px;
		color: var(--main-text);
	}

	.estimate-play__distance {
		align-self: flex-start;
		padding: 4px 10px;
		border-radius: var(--radius-pill);
		background: var(--on-band-fill);
		font-size: 14px;
		font-weight: 600;
	}

	.estimate-play__form {
		display: flex;
		flex-direction: column;
		gap: 4px;
		width: 100%;
	}

	.estimate-play__question {
		margin-bottom: 8px;
		font-size: 15px;
		font-weight: 600;
	}

	.estimate-play__row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 14px;
		margin-top: 6px;
	}

	@media (min-width: 768px) {
		.estimate-play__stops {
			font-size: 26px;
		}
	}
</style>
