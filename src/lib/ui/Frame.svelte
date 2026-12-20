<script lang="ts">
	import type { Snippet } from 'svelte';
	import { useGame } from './context.ts';
	import Icon from './Icon.svelte';

	let {
		hero,
		stage,
		status,
		action,
		moves,
		left,
		archive = null,
		stats = null,
		wide = false,
		done = false
	}: {
		hero: Snippet;
		stage?: Snippet;
		status?: Snippet;
		action?: Snippet;
		moves?: Snippet;
		left?: Snippet;
		archive?: string | null;
		stats?: string | null;
		wide?: boolean;
		done?: boolean;
	} = $props();

	const { game, t, href, openHelp, openStats } = useGame();

	const play = $derived(!!(stage || status || action));
	const split = $derived(play && !!left);
	const roomy = $derived(split || wide);
</script>

{#snippet stageCard()}
	{#if stage}
		<div class="frame__stage">{@render stage()}</div>
	{/if}
{/snippet}

{#snippet actionCard()}
	{#if action}
		<div class="frame__action">{@render action()}</div>
	{/if}
{/snippet}

<header class="frame__header" class:frame__header--wide={roomy}>
	<a class="frame__name" href={href('/')}>{game.name}</a>
	<nav class="frame__nav" aria-label={t.options}>
		<button
			type="button"
			class="frame__tool"
			aria-label={t.help}
			aria-haspopup="dialog"
			onclick={openHelp}
		>
			<Icon name="help" size={22} stroke={2} />
		</button>
		<button
			type="button"
			class="frame__tool"
			aria-label={t.stats}
			aria-haspopup="dialog"
			onclick={() => openStats(stats)}
		>
			<Icon name="stats" size={22} stroke={2} />
		</button>
		{#if archive}
			<a class="frame__tool" href={archive} aria-label={t.archive}
				><Icon name="archive" size={22} stroke={2} /></a
			>
		{/if}
	</nav>
</header>

<main class="frame__main" class:frame__main--wide={roomy} class:frame__main--split={split}>
	<div class="frame__hero">{@render hero()}</div>
	{#if play}
		<div class="frame__column">
			{#if done}
				{@render status?.()}
				{@render actionCard()}
				{@render stageCard()}
			{:else}
				{@render stageCard()}
				{@render status?.()}
				{@render actionCard()}
			{/if}
			{@render moves?.()}
		</div>
	{/if}
	{#if left}
		<div class="frame__column">{@render left()}</div>
	{/if}
</main>

<footer class="frame__footer">
	{t.madeBy}
	<a href="https://gijs6.nl" target="_blank" rel="noopener noreferrer external">gijs6</a>
</footer>

<style>
	.frame__header,
	.frame__hero {
		background: var(--band);
		color: var(--on-band);
		box-shadow: var(--shadow-high);

		:global(:focus-visible) {
			outline-color: var(--on-band);
		}
	}

	.frame__header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		height: 60px;
		margin: 10px 10px 0;
		padding: 0 4px 0 16px;
		border-radius: var(--radius) var(--radius) 0 0;
	}

	.frame__name {
		flex: 1;
		color: var(--on-band);
		font-size: 20px;
		font-weight: 700;
		letter-spacing: -0.02em;
		text-decoration: none;

		&:hover {
			color: var(--on-band);
		}
	}

	.frame__nav {
		display: flex;
		gap: 2px;
	}

	.frame__tool {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: none;
		color: var(--on-band);
		cursor: pointer;

		&:hover {
			background: var(--on-band-fill);
			color: var(--on-band);
		}
	}

	.frame__header,
	.frame__main {
		--page: var(--wide);
	}

	.frame__main {
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding: 0 12px;
	}

	.frame__column {
		display: flex;
		flex-direction: column;
		gap: 12px;
		min-width: 0;
	}

	.frame__hero {
		margin: 0 -2px;
		padding: 6px 16px 22px;
		border-radius: 0 0 var(--radius) var(--radius);
	}

	.frame__stage,
	.frame__action {
		padding: 16px;
		border-radius: var(--radius);
		background: var(--card);
		box-shadow: var(--shadow-high);
	}

	.frame__action {
		display: flex;
		align-items: flex-end;
		gap: 14px;
	}

	.frame__footer {
		padding: 20px 12px 32px;
		font-size: 13px;
		color: var(--muted);
		text-align: center;
	}

	@media (min-width: 768px) {
		.frame__header {
			margin: 16px max(12px, calc((100% - var(--page) - 48px) / 2)) 0;
			padding: 0 24px;
		}

		.frame__name {
			font-size: 22px;
		}

		.frame__main {
			gap: 16px;
			padding: 0 max(24px, calc((100% - var(--page)) / 2));
		}

		.frame__hero {
			margin: 0 -24px -86px;
			padding: 28px 24px 110px;
		}

		.frame__action {
			padding: 18px 20px;
		}
	}

	@media (min-width: 768px) {
		.frame__column {
			gap: 16px;
		}
	}

	@media (min-width: 1100px) {
		.frame__header--wide,
		.frame__main--wide {
			--page: var(--wider);
		}

		.frame__main--split {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			align-items: start;
			column-gap: 20px;
			row-gap: 16px;
		}

		.frame__main--split .frame__hero {
			grid-column: 1 / -1;
		}

		.frame__main--split .frame__column {
			position: sticky;
			top: 16px;
		}
	}
</style>
