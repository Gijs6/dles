<script lang="ts">
	import { EPOCH, addDays, formatDate, weekday } from '#lib/day.ts';
	import { puzzleLabel, type PuzzleConfig } from '#lib/config.ts';
	import Card from '#lib/ui/Card.svelte';
	import { useGame } from '#lib/ui/context.ts';
	import Frame from '#lib/ui/Frame.svelte';

	let { puzzle, today }: { puzzle: PuzzleConfig; today: string } = $props();

	const { game, t, locale, stores, puzzleHref } = useGame();
	const store = $derived(stores[puzzle.key]);

	interface Month {
		key: string;
		first: string;
		offset: number;
		days: string[];
	}

	function weeks(month: Month): (string | null)[][] {
		const cells: (string | null)[] = [...Array(month.offset).fill(null), ...month.days];
		while (cells.length % 7) cells.push(null);
		return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
	}

	const months = $derived.by(() => {
		const out: Month[] = [];
		for (let date = game.epoch ?? EPOCH; date <= today; date = addDays(date, 1)) {
			const key = date.slice(0, 7);
			if (out[0]?.key !== key) out.unshift({ key, first: date, offset: weekday(date), days: [] });
			out[0].days.push(date);
		}
		return out;
	});

	function describe(date: string) {
		const day = store.day(date);
		const name = formatDate(date, locale);
		if (!day?.result) {
			return day?.moves.length
				? { cls: 'playing', label: `${name}, ${t.playing.toLowerCase()}`, mark: '…' }
				: { cls: 'open', label: `${name}, ${t.unplayed}`, mark: '' };
		}
		const late = day.finishedOn !== date;
		const won = day.result.won;
		const tries = puzzle.kind === 'guess' || puzzle.kind === 'order';
		const mark = tries && !won ? '✗' : String(day.result.score);
		const cls = !won ? 'lost' : late ? 'late' : 'won';
		const what = !won ? t.legend.lost : late ? t.legend.late : t.legend.won;
		return { cls, label: `${name}, ${what}, ${mark}`, mark };
	}

	const note = $derived(
		puzzle.kind === 'guess' || puzzle.kind === 'order'
			? t.tries
			: puzzle.kind === 'chain'
				? t.chainLengths
				: t.points
	);
</script>

<svelte:head>
	<title>{t.archive}{puzzleLabel(puzzle) ? ` ${puzzleLabel(puzzle)}` : ''} - {game.name}</title>
</svelte:head>

{#snippet hero()}
	<div class="archive-page__hero">
		<h1 class="hero-title">{t.archive}</h1>
		{#if puzzleLabel(puzzle)}<p class="archive-page__label">{puzzleLabel(puzzle)}</p>{/if}
	</div>
{/snippet}

{#snippet left()}
	<div class="archive-page__months" class:archive-page__months--split={months.length > 1}>
		{#each months as month (month.key)}
			{@const title = formatDate(month.first, locale, { month: 'long', year: 'numeric' })}
			<Card {title} extra={note}>
				<table class="archive-page__calendar">
					<caption class="visually-hidden">{title}</caption>
					<thead>
						<tr>
							{#each t.weekdays as name (name)}
								<th class="archive-page__weekday" scope="col">{name}</th>
							{/each}
						</tr>
					</thead>
					<tbody>
						{#each weeks(month) as week, w (w)}
							<tr>
								{#each week as date, d (d)}
									<td class="archive-page__day">
										{#if date}
											{@const info = describe(date)}
											<a
												href={puzzleHref(puzzle, date === today ? '' : `/${t.path.day}/${date}`)}
												class="archive-page__cell archive-page__cell--{info.cls}"
												class:archive-page__cell--today={date === today}
												aria-current={date === today ? 'date' : undefined}
												aria-label={info.label}
											>
												<span class="archive-page__date" aria-hidden="true"
													>{Number(date.slice(8))}</span
												>
												{#if info.mark}<span class="archive-page__mark" aria-hidden="true"
														>{info.mark}</span
													>{/if}
											</a>
										{/if}
									</td>
								{/each}
							</tr>
						{/each}
					</tbody>
				</table>
				<ul class="archive-page__legend">
					<li class="archive-page__key">
						<span class="archive-page__swatch archive-page__swatch--won" aria-hidden="true"
						></span>{t.legend.won}
					</li>
					<li class="archive-page__key">
						<span class="archive-page__swatch archive-page__swatch--late" aria-hidden="true"
						></span>{t.legend.late}
					</li>
					<li class="archive-page__key">
						<span class="archive-page__swatch archive-page__swatch--lost" aria-hidden="true"
						></span>{t.legend.lost}
					</li>
					<li class="archive-page__key">
						<span class="archive-page__swatch archive-page__swatch--playing" aria-hidden="true"
						></span>{t.playing.toLowerCase()}
					</li>
				</ul>
			</Card>
		{/each}
	</div>
{/snippet}

<Frame {hero} {left} stats={puzzle.key} wide={months.length > 1} />

<style>
	.archive-page__hero {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.archive-page__months {
		display: grid;
		gap: 12px;
		align-items: start;
	}

	.archive-page__label {
		font-weight: 600;
	}

	.archive-page__calendar {
		width: calc(100% + 12px);
		border-collapse: separate;
		border-spacing: 6px;
		margin: -6px;
		table-layout: fixed;
	}

	.archive-page__weekday {
		padding: 0 0 4px;
		font-size: 12px;
		font-weight: 400;
		color: var(--muted);
		text-align: center;
	}

	.archive-page__day {
		padding: 0;
	}

	.archive-page__cell {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		aspect-ratio: 1;
		border-radius: var(--radius);
		background: var(--card);
		box-shadow:
			0 1px 2px rgba(0, 0, 0, 0.08),
			inset 0 0 0 1px var(--divider);
		color: var(--ink);
		line-height: 1.1;
		text-decoration: none;

		&:hover {
			color: var(--ink);
		}
	}

	.archive-page__cell--won,
	.archive-page__cell--lost {
		box-shadow: none;
		color: #fff;

		&:hover {
			color: #fff;
		}
	}

	.archive-page__cell--won {
		background: var(--main);
	}

	.archive-page__cell--lost {
		background: var(--miss-strong);
	}

	.archive-page__cell--late {
		background: var(--soft);
		box-shadow: none;
	}

	.archive-page__cell--late::after,
	.archive-page__swatch--late::after {
		content: '';
		position: absolute;
		top: 4px;
		right: 4px;
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--ink);
	}

	.archive-page__cell--playing {
		box-shadow: inset 0 0 0 2px var(--accent);
	}

	.archive-page__cell--today {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.archive-page__date {
		font-size: 12px;
		opacity: 0.8;
	}

	.archive-page__mark {
		font-size: 16px;
		font-weight: 700;
	}

	.archive-page__legend {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 14px;
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: 13px;
		color: var(--muted);
	}

	.archive-page__key {
		display: inline-flex;
		align-items: center;
		gap: 6px;
	}

	.archive-page__swatch {
		position: relative;
		width: 14px;
		height: 14px;
		border-radius: 3px;
	}

	.archive-page__swatch--won {
		background: var(--main);
	}

	.archive-page__swatch--late {
		background: var(--soft);

		&::after {
			top: 2px;
			right: 2px;
			width: 4px;
			height: 4px;
		}
	}

	.archive-page__swatch--lost {
		background: var(--miss-strong);
	}

	.archive-page__swatch--playing {
		box-shadow: inset 0 0 0 2px var(--accent);
	}

	@media (min-width: 768px) {
		.archive-page__months {
			gap: 16px;
		}
	}

	@media (min-width: 1100px) {
		.archive-page__months--split {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
