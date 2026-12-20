<script lang="ts">
	import type { OrderCard, Outcome } from '#lib/board.ts';
	import { useGame } from '#lib/ui/context.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import { outcomeTone } from '#lib/ui/tones.ts';

	let {
		card,
		outcome = null,
		code = null
	}: { card: OrderCard; outcome?: Outcome | null; code?: string | null } = $props();

	const { t, href } = useGame();
</script>

<figure class="order-card">
	{#if card.src}
		<img class="order-card__image" src={href(card.src)} alt="" draggable="false" />
	{/if}
	<figcaption class="order-card__caption">
		{#if outcome}
			<span class="marker order-card__mark tone-{outcomeTone(outcome)}" aria-hidden="true">
				<Icon name={outcome === 'hit' ? 'check' : 'x'} size={12} stroke={3} />
			</span>
		{/if}
		<span class="order-card__title">
			{#if code}<b class="order-card__code">{code}</b>{/if}
			{card.title}
			{#if outcome}<span class="visually-hidden">, {outcome === 'hit' ? t.good : t.bad}</span>{/if}
		</span>
	</figcaption>
</figure>

<style>
	.order-card {
		display: flex;
		flex-direction: column;
		gap: 6px;
		margin: 0;
	}

	.order-card__image {
		display: block;
		width: 100%;
		aspect-ratio: 1;
		border-radius: calc(var(--radius) / 2);
		background: var(--image-bg);
		object-fit: cover;
		object-position: top;
		pointer-events: none;
	}

	.order-card__caption {
		display: flex;
		align-items: flex-start;
		gap: 6px;
		min-height: 28px;
		padding: 0 2px;
	}

	.order-card__mark {
		width: 20px;
		height: 20px;
	}

	.order-card__title {
		display: -webkit-box;
		overflow: hidden;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 3;
		line-clamp: 3;
		font-size: 12px;
		font-weight: 600;
		line-height: 1.3;
		color: var(--muted);
	}

	.order-card__code {
		margin-right: 4px;
		color: var(--main-text);
	}
</style>
