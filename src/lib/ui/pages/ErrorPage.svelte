<script lang="ts">
	import { page } from '$app/state';
	import Card from '#lib/ui/Card.svelte';
	import { useGame } from '#lib/ui/context.ts';
	import Frame from '#lib/ui/Frame.svelte';

	const { game, t, href } = useGame();

	const title = $derived(page.status === 404 ? t.notFound : t.failed);
</script>

<svelte:head>
	<title>{page.status} {title} - {game.name}</title>
</svelte:head>

{#snippet hero()}
	<div class="error-page__hero">
		<p class="error-page__code tabular">{page.status}</p>
		<h1 class="hero-title">{title}</h1>
	</div>
{/snippet}

{#snippet left()}
	<Card>
		<a class="button error-page__back" href={href('/')}>{t.backToday}</a>
	</Card>
{/snippet}

<Frame {hero} {left} />

<style>
	.error-page__hero {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.error-page__code {
		font-size: 56px;
		font-weight: 700;
		line-height: 1;
		color: var(--accent);
	}

	.error-page__back {
		align-self: flex-start;
	}
</style>
