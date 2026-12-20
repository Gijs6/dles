<script lang="ts">
	import type { PuzzleConfig } from '#lib/config.ts';
	import { useGame } from './context.ts';
	import Icon from './Icon.svelte';

	let { current, date }: { current: string; date: string } = $props();

	const { game, t, stores, puzzleHref } = useGame();

	const rows = $derived.by(() => {
		const out: { label: string; puzzles: PuzzleConfig[] }[] = [];
		for (const p of game.puzzles) {
			const row = p.variant!.level ? p.variant!.mode : '';
			if (out.at(-1)?.label !== row) out.push({ label: row, puzzles: [] });
			out.at(-1)!.puzzles.push(p);
		}
		return out;
	});
</script>

<nav class="puzzle-nav" aria-label={t.puzzles}>
	{#each rows as row (row.label)}
		<div
			class="puzzle-nav__row"
			role="group"
			aria-labelledby={row.label ? `puzzle-nav-${row.label}` : undefined}
		>
			{#if row.label}
				<span class="puzzle-nav__label" id="puzzle-nav-{row.label}">{row.label}</span>
			{/if}
			{#each row.puzzles as p (p.key)}
				{@const result = stores[p.key]?.day(date)?.result}
				<a
					href={puzzleHref(p)}
					class="puzzle-nav__link"
					class:puzzle-nav__link--current={p.key === current}
					aria-current={p.key === current ? 'page' : undefined}
				>
					{p.variant!.level ?? p.variant!.mode}
					{#if result}
						<span class="marker puzzle-nav__result {result.won ? 'tone-top' : 'tone-poor'}"
							><Icon name={result.won ? 'check' : 'x'} size={12} stroke={3.4} /></span
						>
						<span class="visually-hidden">, {result.won ? t.solved : t.lost}</span>
					{/if}
				</a>
			{/each}
		</div>
	{/each}
</nav>

<style>
	.puzzle-nav {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.puzzle-nav__row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
	}

	.puzzle-nav__label {
		width: 44px;
		font-size: 13px;
		font-weight: 600;
		color: var(--on-band-muted);
	}

	.puzzle-nav__link {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		height: 32px;
		padding: 0 12px;
		border-radius: var(--radius-pill);
		background: var(--on-band-fill);
		color: var(--on-band);
		font-size: 14px;
		font-weight: 600;
		text-decoration: none;

		&:hover {
			background: var(--on-band-fill-hover);
			color: var(--on-band);
		}
	}

	.puzzle-nav__link--current {
		background: var(--accent);
		color: var(--on-accent);

		&:hover {
			background: var(--accent);
			color: var(--on-accent);
		}
	}

	.puzzle-nav__result {
		width: 18px;
		height: 18px;
		margin-right: -4px;
	}
</style>
