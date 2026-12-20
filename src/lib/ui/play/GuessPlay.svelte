<script lang="ts">
	import type { Board, Day, GuessView, Suggestion } from '#lib/board.ts';
	import { puzzleLabel, type GuessConfig } from '#lib/config.ts';
	import { suggest } from '#lib/names.ts';
	import { fetchSuggestions } from '#lib/ui/api.ts';
	import Card from '#lib/ui/Card.svelte';
	import { useGame } from '#lib/ui/context.ts';
	import DayNav from '#lib/ui/DayNav.svelte';
	import Dots from '#lib/ui/Dots.svelte';
	import Frame from '#lib/ui/Frame.svelte';
	import PuzzleNav from '#lib/ui/PuzzleNav.svelte';
	import Result from '#lib/ui/Result.svelte';
	import { outcomeTone } from '#lib/ui/tones.ts';
	import Verdict from '#lib/ui/Verdict.svelte';
	import ChoiceGrid from './ChoiceGrid.svelte';
	import GuessField from './GuessField.svelte';
	import GuessList from './GuessList.svelte';
	import HintList from './HintList.svelte';
	import NameMask from './NameMask.svelte';
	import type { Play } from './play.svelte.ts';

	let { day, puzzle, play, extra }: { day: Day; puzzle: GuessConfig; play: Play; extra: boolean } =
		$props();

	const { game, t, base, names, puzzleHref } = useGame();
	const text = $derived(puzzle.text);

	const board = $derived(play.board as Board<GuessView>);
	const view = $derived(board.view);
	const result = $derived(board.result);
	const done = $derived(!!result);
	const wrong = $derived(view.guesses.filter((g) => g.outcome !== 'hit'));
	const last = $derived(done ? null : (view.guesses.at(-1) ?? null));
	const revealOnStage = $derived(view.reveal?.length === 1 && view.reveal[0].kind === 'custom');
	const stageHint = $derived(done && revealOnStage ? view.reveal![0] : view.hero);
	const showReveal = $derived(done && !!view.reveal?.length && !revealOnStage);
	const hasSide = $derived(showReveal || view.hints.length > 0);

	const fresh = $derived(view.guesses.slice(play.fresh).map((g) => g.value));

	const marks = $derived(view.guesses.map((g) => `tone-${outcomeTone(g.outcome)}`));

	const progressLabel = $derived(
		!result
			? t.triesUsed(view.guesses.length, view.max)
			: result.won
				? t.solvedIn(view.guesses.length)
				: t.notSolved
	);

	const errors = $derived({
		invalid: text.invalid,
		duplicate: text.duplicate,
		finished: t.network,
		network: t.network
	});

	const capitalize = (word: string) => word[0].toUpperCase() + word.slice(1);

	const lastTitle = $derived.by(() => {
		if (!last) return '';
		const word = capitalize(last.outcome === 'partial' ? t.almost : t.bad);
		const direction = last.feedback.find((f) => f.kind === 'direction');
		return direction ? `${word}, ${direction.up ? t.higher : t.lower}` : `${word}!`;
	});

	const source = $derived.by((): ((q: string) => Promise<Suggestion[]> | Suggestion[]) | null => {
		if (view.input !== 'search') return null;
		const guessed = view.guesses.map((g) => g.value);
		const list = names[puzzle.key];
		if (list) return (q) => suggest(list, q, guessed).map((value) => ({ value }));
		return async (q) =>
			(await fetchSuggestions(base, puzzle.key, q, extra)).filter(
				(s) => !guessed.includes(s.value)
			);
	});

	$effect(() => play.sync());
</script>

{#snippet hero()}
	{#if !day.isToday}<DayNav {day} {puzzle} />{/if}
	<div class="guess-play__hero">
		{#if game.puzzles.length > 1}
			<h1 class="visually-hidden">{puzzleLabel(puzzle)}</h1>
			<PuzzleNav current={puzzle.key} date={day.date} />
		{:else if view.mask || (view.answer && !text.question)}
			<h1>
				<NameMask
					mask={view.mask}
					answer={view.answer}
					label={view.answer ? `${text.label} ${view.answer}` : text.label}
				/>
			</h1>
		{:else}
			<h1 class="hero-title">{view.answer ?? text.question}</h1>
		{/if}
	</div>
{/snippet}

{#snippet stage()}
	<HintList hints={[stageHint!]} />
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
			text={result.won
				? t.inTries(view.guesses.length)
				: game.puzzles.length > 1 && view.answer
					? `${t.answerWas} ${view.answer}.`
					: ''}
			{progress}
		/>
	{:else if last}
		<Verdict tone={outcomeTone(last.outcome)} title={lastTitle} {progress} />
	{:else}
		<Verdict tone="neutral" {progress} />
	{/if}
{/snippet}

{#snippet action()}
	{#if result}
		<Result {puzzle} {board} date={day.date} isToday={day.isToday} />
	{:else}
		<div class="guess-play__input">
			{#if play.error}
				<p id="guess-error" class="form-error" role="alert">{errors[play.error]}</p>
			{/if}
			{#if view.choices}
				<ChoiceGrid
					choices={view.choices}
					guesses={view.guesses}
					label={text.label}
					disabled={play.pending}
					onpick={(id) => play.move(id)}
				/>
			{:else}
				<GuessField
					id="guess"
					label={text.label}
					placeholder={text.placeholder}
					submit={text.submit}
					pending={play.pending}
					error={play.error ? 'guess-error' : null}
					{source}
					noResults={text.noResults}
					listLabel={t.suggestions}
					transform={view.input === 'code' ? (v) => v.toUpperCase().replace(/\s+/g, '') : undefined}
					onguess={(value) => play.move(value)}
				/>
			{/if}
		</div>
	{/if}
{/snippet}

{#snippet left()}
	{#if showReveal}
		<Card title={text.reveal}><HintList hints={view.reveal ?? []} /></Card>
	{:else if view.hints.length}
		<Card title={text.hints ?? null} extra={t.hintsShown(view.hints.length, view.hintTotal)}>
			<HintList hints={view.hints} />
		</Card>
	{/if}
{/snippet}

{#snippet moves()}
	{#if wrong.length}
		<GuessList guesses={wrong} choices={view.choices} {fresh} />
	{/if}
{/snippet}

<Frame
	{hero}
	stage={stageHint ? stage : undefined}
	{status}
	{action}
	{moves}
	{done}
	left={hasSide ? left : undefined}
	archive={puzzleHref(puzzle, `/${t.path.archive}`)}
	stats={puzzle.key}
/>

<style>
	.guess-play__hero {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 16px;
		padding-top: 4px;
	}

	.guess-play__input {
		display: flex;
		flex-direction: column;
		gap: 8px;
		width: 100%;
	}
</style>
