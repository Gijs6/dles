<script lang="ts">
	import { settings } from '#lib/ui/settings.svelte.ts';

	let { data }: { data: { name: string; cldr: string | null } } = $props();
</script>

<div class="unicode-name" role="group" aria-label="The character to pick">
	<p class="unicode-name__name">{data.name}</p>
	{#if settings.extraNames && data.cldr && data.cldr.toUpperCase() !== data.name}
		<p class="unicode-name__cldr">{data.cldr}</p>
	{/if}
</div>

<style>
	.unicode-name {
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 8px 4px;
	}

	.unicode-name__name {
		font-size: 22px;
		font-weight: 700;
		letter-spacing: 0.01em;
		overflow-wrap: anywhere;
	}

	.unicode-name__cldr {
		font-size: 15px;
		color: var(--muted);
	}
</style>
