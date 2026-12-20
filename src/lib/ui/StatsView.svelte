<script lang="ts">
	import { today } from '#lib/day.ts';
	import { dayStats, type Stats } from '#lib/stats.ts';
	import { useGame } from './context.ts';

	let { puzzle }: { puzzle: string | null } = $props();

	const { game, t, stores } = useGame();

	const config = $derived(game.puzzles.find((p) => p.key === puzzle) ?? null);

	const stats: Stats = $derived(
		config
			? stores[config.key].stats()
			: dayStats(
					game.puzzles.map((p) => stores[p.key].records()),
					today()
				)
	);

	const heading = $derived(
		!config
			? t.solvedPerDay
			: config.kind === 'guess' || config.kind === 'order'
				? t.tries
				: config.kind === 'chain'
					? t.chainLengths
					: t.points
	);

	const peak = $derived(Math.max(1, ...stats.buckets.map((b) => b.count)));
</script>

<dl class="stats-view__cards">
	<div class="stats-view__card">
		<dt class="stats-view__term">{t.played}</dt>
		<dd class="stats-view__value">{stats.played}</dd>
	</div>
	<div class="stats-view__card">
		<dt class="stats-view__term">{t.streak}</dt>
		<dd class="stats-view__value">{stats.currentStreak}</dd>
	</div>
	<div class="stats-view__card">
		<dt class="stats-view__term">{t.best}</dt>
		<dd class="stats-view__value">{stats.bestStreak}</dd>
	</div>
</dl>

{#if stats.played}
	<h3 class="stats-view__heading">{heading}</h3>
	<ol class="stats-view__bars">
		{#each stats.buckets as bucket (bucket.label)}
			<li class="stats-view__row">
				<span class="stats-view__label tabular">{bucket.label}</span>
				<span class="stats-view__track">
					<span
						class="stats-view__bar tabular"
						class:stats-view__bar--miss={bucket.miss}
						class:stats-view__bar--today={bucket.today}
						style:width="{(bucket.count / peak) * 100}%">{bucket.count}</span
					>
				</span>
			</li>
		{/each}
	</ol>
{/if}

<style>
	.stats-view__cards {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 8px;
		margin: 0;
	}

	.stats-view__card {
		display: flex;
		flex-direction: column-reverse;
		padding: 10px 12px;
		border-radius: var(--radius);
		background: var(--tint);
	}

	.stats-view__term {
		font-size: 13px;
		color: var(--muted);
	}

	.stats-view__value {
		margin: 0;
		font-size: 26px;
		font-weight: 700;
		color: var(--main-text);
	}

	.stats-view__heading {
		font-size: 15px;
		font-weight: 600;
	}

	.stats-view__bars {
		display: flex;
		flex-direction: column;
		gap: 6px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.stats-view__row {
		display: grid;
		grid-template-columns: 64px minmax(0, 1fr);
		align-items: center;
		gap: 10px;
		font-size: 14px;
	}

	.stats-view__label {
		color: var(--muted);
		text-align: right;
	}

	.stats-view__bar {
		display: inline-flex;
		align-items: center;
		justify-content: flex-end;
		min-width: 28px;
		height: 24px;
		padding: 0 8px;
		border-radius: 4px;
		background: var(--soft);
		color: var(--ink);
		font-size: 13px;
		font-weight: 700;
	}

	.stats-view__bar--today {
		background: var(--main);
		color: #fff;
	}

	.stats-view__bar--miss {
		background: var(--miss-strong);
		color: #fff;
	}
</style>
