<script lang="ts">
	import { formatDate } from '#lib/day.ts';
	import type { PuzzleConfig } from '#lib/config.ts';
	import type { Day } from '#lib/board.ts';
	import { useGame } from './context.ts';
	import Icon from './Icon.svelte';

	let { day, puzzle }: { day: Day; puzzle: PuzzleConfig } = $props();

	const { t, locale, puzzleHref } = useGame();

	const link = (date: string) =>
		puzzleHref(puzzle, date === day.today ? '' : `/${t.path.day}/${date}`);
</script>

<nav class="day-nav" aria-label={t.dayNav}>
	<a class="day-nav__link day-nav__link--today" href={puzzleHref(puzzle)}
		><Icon name="back" size={18} stroke={2.4} />{t.today}</a
	>
	<span class="day-nav__date">
		<time class="day-nav__time" datetime={day.date}>{formatDate(day.date, locale)}</time>
		<span class="day-nav__number">#{day.number}</span>
	</span>
	<span class="day-nav__steps">
		{#if day.prev}
			<a
				class="day-nav__link day-nav__link--step"
				href={link(day.prev)}
				rel="prev"
				aria-label={t.prevDay}><Icon name="prev" size={20} stroke={2.4} /></a
			>
		{/if}
		{#if day.next}
			<a
				class="day-nav__link day-nav__link--step"
				href={link(day.next)}
				rel="next"
				aria-label={t.nextDay}><Icon name="next" size={20} stroke={2.4} /></a
			>
		{/if}
	</span>
</nav>

<style>
	.day-nav {
		display: flex;
		align-items: center;
		gap: 12px;
		margin-bottom: 14px;
		padding: 4px 4px 4px 0;
		color: var(--on-band);
		font-size: 14px;
	}

	.day-nav__link {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		border-radius: var(--radius-pill);
		color: var(--on-band);
		text-decoration: none;

		&:hover {
			background: var(--on-band-fill-hover);
			color: var(--on-band);
		}
	}

	.day-nav__link--today {
		height: 32px;
		padding: 0 12px 0 8px;
		background: var(--on-band-fill);
		font-weight: 600;
	}

	.day-nav__link--step {
		justify-content: center;
		width: 36px;
		height: 36px;
	}

	.day-nav__date {
		display: flex;
		flex: 1;
		flex-direction: column;
		line-height: 1.2;
	}

	.day-nav__time {
		font-weight: 600;
	}

	.day-nav__number {
		font-size: 12px;
		color: var(--on-band-muted);
	}

	.day-nav__steps {
		display: flex;
		gap: 2px;
	}
</style>
