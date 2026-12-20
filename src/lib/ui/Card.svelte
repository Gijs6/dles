<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		title = null,
		extra = null,
		aside,
		tight = false,
		label = null,
		children
	}: {
		title?: string | null;
		extra?: string | null;
		aside?: Snippet;
		tight?: boolean;
		label?: string | null;
		children: Snippet;
	} = $props();

	const id = $props.id();
</script>

<section
	class="card"
	class:card--tight={tight}
	aria-labelledby={title ? `${id}-title` : undefined}
	aria-label={label}
>
	{#if title}
		<div class="card__head">
			<h2 class="card__title" id="{id}-title">{title}</h2>
			{#if aside}
				{@render aside()}
			{:else if extra}
				<span class="card__extra">{extra}</span>
			{/if}
		</div>
	{/if}
	{@render children()}
</section>

<style>
	.card {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 12px;
		min-width: 0;
		padding: 16px;
		border-radius: var(--radius);
		background: var(--card);
		box-shadow: var(--shadow);
	}

	.card--tight {
		gap: 8px;
		padding: 10px;
	}

	.card__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}

	.card__title {
		font-size: 15px;
		font-weight: 600;
	}

	.card__extra {
		font-size: 13px;
		color: var(--muted);
	}
</style>
