<script lang="ts">
	import type { Round } from '#lib/board.ts';
	import { useGame } from '#lib/ui/context.ts';
	import { pointsTone } from '#lib/ui/tones.ts';

	let {
		rounds,
		routes,
		current = -1
	}: { rounds: Round[]; routes: boolean; current?: number } = $props();

	const { t } = useGame();

	const SHORT: [RegExp, string][] = [
		[/^Intercity direct\b/, 'ICD'],
		[/^Intercity\b/, 'IC'],
		[/^Sprinter\b/, 'SPR'],
		[/^Stoptrein\b/, 'ST']
	];

	const line = (train: string) =>
		SHORT.reduce((name, [pattern, short]) => name.replace(pattern, short), train);
</script>

<ol class="round-list">
	{#each rounds as round, i (i)}
		{@const open = round.guess === null}
		<li
			class="round-list__round tone-{open ? 'neutral' : pointsTone(round.points ?? 0)}"
			class:round-list__round--open={open}
			aria-current={i === current ? 'step' : undefined}
		>
			<span class="marker round-list__number">{i + 1}</span>
			<span class="round-list__what">
				{#if open}
					<span class="round-list__pair"
						>{#if round.from}{round.from}
							<span aria-hidden="true">–</span><span class="visually-hidden">{t.routeTo}</span>
							{round.to}{:else}{t.ride(i + 1, rounds.length)}{/if}</span
					>
				{:else}
					<span class="round-list__pair"
						>{round.from} <span aria-hidden="true">–</span><span class="visually-hidden"
							>{t.routeTo}</span
						>
						{round.to}</span
					>
					<span class="round-list__meta"
						>{t.offBy(
							Math.abs((round.guess ?? 0) - (round.actual ?? 0)),
							(round.guess ?? 0) > (round.actual ?? 0)
						)} · {t.actual(round.actual ?? 0)}</span
					>
				{/if}
				{#if routes && round.legs?.length}
					<span class="round-list__route"
						><span class="round-list__stop">{round.legs[0].from}</span
						>{#each round.legs as leg, j (j)}
							<span class="round-list__line">{line(leg.train)}</span>
							<span class="round-list__stop">{leg.to}</span>{/each}</span
					>
				{/if}
			</span>
			{#if !open}
				<span class="round-list__points"
					>{round.points}<span class="visually-hidden"> {t.unitPoints}</span></span
				>
			{/if}
		</li>
	{/each}
</ol>

<style>
	.round-list {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.round-list__round {
		display: grid;
		grid-template-columns: 24px minmax(0, 1fr) auto;
		align-items: start;
		gap: 12px;
		padding: 8px 0;
	}

	.round-list__round + .round-list__round {
		border-top: 1px solid var(--divider);
	}

	.round-list__round--open {
		color: var(--muted);
	}

	.round-list__round--open .round-list__number {
		background: none;
		box-shadow: inset 0 0 0 2px var(--ring);
		color: var(--muted);
	}

	.round-list__round[aria-current] .round-list__number {
		box-shadow: inset 0 0 0 2px var(--main-text);
		color: var(--ink);
	}

	.round-list__round[aria-current] .round-list__pair {
		color: var(--ink);
	}

	.round-list__number {
		font-size: 13px;
		font-weight: 700;
	}

	.round-list__what {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.round-list__pair {
		overflow: hidden;
		font-size: 15px;
		font-weight: 600;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.round-list__meta {
		font-size: 13px;
		color: var(--muted);
	}

	.round-list__points {
		font-size: 17px;
		font-weight: 700;
		color: var(--tone-text);
	}

	.round-list__route {
		margin-top: 2px;
		font-size: 13px;
		color: var(--muted);
	}

	.round-list__stop {
		white-space: nowrap;
	}

	.round-list__line {
		display: inline-flex;
		flex-direction: column;
		align-items: center;
		margin: 0 4px;
		padding: 0 2px;
		vertical-align: -2px;
		font-size: 11px;
		font-weight: 600;
		line-height: 1.1;
		color: var(--ink);
		white-space: nowrap;
	}

	.round-list__line::after {
		content: '';
		align-self: stretch;
		min-width: 28px;
		height: 8px;
		background: var(--main-text);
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
</style>
