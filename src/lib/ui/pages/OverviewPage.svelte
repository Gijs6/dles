<script lang="ts">
	import { formatDate } from '#lib/day.ts';
	import { shareDay } from '#lib/share.ts';
	import { dayStats } from '#lib/stats.ts';
	import Card from '#lib/ui/Card.svelte';
	import CopyButton from '#lib/ui/CopyButton.svelte';
	import { useGame } from '#lib/ui/context.ts';
	import Frame from '#lib/ui/Frame.svelte';
	import Icon from '#lib/ui/Icon.svelte';

	let { today, numbers }: { today: string; numbers: Record<string, number> } = $props();

	const { game, t, locale, stores, puzzleHref } = useGame();

	const tiles = $derived(
		game.puzzles.map((p) => {
			const day = stores[p.key].day(today);
			const state = !day?.moves.length
				? 'new'
				: !day.result
					? 'playing'
					: day.result.won
						? 'won'
						: 'lost';
			const label = !day?.board?.result
				? state === 'playing'
					? t.playing
					: state === 'new'
						? t.notStarted
						: t.lost
				: `${state === 'won' ? t.solved : t.lost} (${day.board.result.label})`;
			return { puzzle: p, state, label, board: day?.board ?? null };
		})
	);

	const finished = $derived(tiles.filter((tile) => tile.board?.result));
	const streak = $derived(
		dayStats(
			game.puzzles.map((p) => stores[p.key].records()),
			today
		).currentStreak
	);

	function shareText() {
		const played = finished.map((tile) => ({ puzzle: tile.puzzle, board: tile.board! }));
		return shareDay(
			game,
			numbers[game.puzzles[0].key],
			played,
			t.doneToday(played.length, tiles.length)
		);
	}
</script>

<svelte:head>
	<title>{game.name}</title>
</svelte:head>

{#snippet hero()}
	<div class="overview-page__hero">
		<h1 class="hero-title">
			{formatDate(today, locale, { weekday: 'long', day: 'numeric', month: 'long' })}
		</h1>
		<p class="overview-page__streak">
			<span class="overview-page__streak-value">{streak}</span>
			<span class="overview-page__streak-label">{t.dayStreak(streak)}</span>
		</p>
	</div>
{/snippet}

{#snippet left()}
	<Card>
		<div class="overview-page__share">
			<p class="overview-page__done">{t.doneToday(finished.length, tiles.length)}</p>
			<CopyButton text={shareText} label={t.shareDay} disabled={!finished.length} />
		</div>
	</Card>
	<ul class="overview-page__tiles">
		{#each tiles as tile (tile.puzzle.key)}
			{@const { mode, level } = tile.puzzle.variant!}
			<li>
				<a class="overview-page__tile" href={puzzleHref(tile.puzzle)}>
					<span class="overview-page__top">
						<span class="overview-page__name">
							{#if level}<span class="overview-page__mode">{mode}</span>{/if}
							<span class="overview-page__level">{level ?? mode}</span>
						</span>
						<span
							class="overview-page__state overview-page__state--{tile.state}"
							aria-hidden="true"
						>
							{#if tile.state === 'won'}<Icon name="check" size={16} stroke={3} />{/if}
							{#if tile.state === 'lost'}<Icon name="x" size={16} stroke={3} />{/if}
						</span>
					</span>
					<span class="overview-page__status">{tile.label}</span>
				</a>
			</li>
		{/each}
	</ul>
{/snippet}

<Frame {hero} {left} stats={null} wide />

<style>
	.overview-page__hero {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.overview-page__streak {
		display: flex;
		align-items: baseline;
		gap: 10px;
		line-height: 1;
	}

	.overview-page__streak-value {
		font-size: 56px;
		font-weight: 700;
	}

	.overview-page__streak-label {
		font-size: 17px;
		font-weight: 600;
	}

	.overview-page__share {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}

	.overview-page__done {
		font-weight: 700;
	}

	.overview-page__tiles {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 10px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.overview-page__tile {
		display: flex;
		flex-direction: column;
		gap: 10px;
		height: 100%;
		min-height: 96px;
		padding: 14px;
		border-radius: var(--radius);
		background: var(--card);
		box-shadow: var(--shadow);
		color: var(--ink);
		text-decoration: none;

		&:hover {
			box-shadow: var(--shadow-high);
			color: var(--ink);
		}
	}

	.overview-page__top {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
	}

	.overview-page__name {
		display: flex;
		flex-direction: column;
	}

	.overview-page__mode {
		font-size: 13px;
		color: var(--muted);
	}

	.overview-page__level {
		font-size: 17px;
		font-weight: 700;
	}

	.overview-page__state {
		display: grid;
		place-items: center;
		width: 28px;
		height: 28px;
		border-radius: 50%;
		color: #fff;
	}

	.overview-page__state--won {
		background: var(--hit);
	}

	.overview-page__state--lost {
		background: var(--miss);
	}

	.overview-page__state--playing {
		border: 3px solid var(--accent);
	}

	.overview-page__state--new {
		border: 2px dashed var(--ring);
	}

	.overview-page__status {
		margin-top: auto;
		font-size: 13px;
		color: var(--muted);
	}

	@media (min-width: 768px) {
		.overview-page__tiles {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}

		.overview-page__tile {
			min-height: 130px;
		}
	}
</style>
