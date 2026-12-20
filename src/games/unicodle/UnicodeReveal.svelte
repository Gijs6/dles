<script lang="ts">
	import Card from '#lib/ui/Card.svelte';
	import { useGame } from '#lib/ui/context.ts';
	import CopyButton from '#lib/ui/CopyButton.svelte';

	let {
		data
	}: {
		data: {
			char: string;
			src: string;
			name: string;
			cldr: string | null;
			code: string;
			block: string;
			category: string;
			age: string;
			utf8: string;
		};
	} = $props();

	const { href } = useGame();

	const rows = $derived([
		['Code point', data.code],
		['Block', data.block],
		['Category', data.category],
		['Version', data.age],
		['UTF-8', data.utf8]
	]);
</script>

<Card>
	<div class="unicode-reveal__top">
		<span class="unicode-reveal__disc"
			><span
				class="unicode-reveal__glyph"
				style:--src="url('{href(data.src)}')"
				role="img"
				aria-label={data.name}
			></span></span
		>
		<span class="unicode-reveal__names">
			<span class="unicode-reveal__name">{data.name}</span>
			{#if data.cldr && data.cldr.toUpperCase() !== data.name}<span class="unicode-reveal__cldr"
					>{data.cldr}</span
				>{/if}
		</span>
	</div>
	<dl class="unicode-reveal__facts">
		{#each rows as [label, value] (label)}
			<dt class="unicode-reveal__term">{label}</dt>
			<dd class="unicode-reveal__value tabular">{value}</dd>
		{/each}
	</dl>
	<div class="unicode-reveal__actions">
		<CopyButton text={() => data.char} label="Copy character" secondary />
		<a
			class="unicode-reveal__link"
			href="https://www.compart.com/en/unicode/{data.code}"
			target="_blank"
			rel="noopener noreferrer external">View on compart.com</a
		>
	</div>
</Card>

<style>
	.unicode-reveal__top {
		display: flex;
		align-items: center;
		gap: 16px;
	}

	.unicode-reveal__disc {
		display: grid;
		flex: none;
		place-items: center;
		width: 112px;
		height: 112px;
		border-radius: 50%;
		background: var(--tint);
	}

	.unicode-reveal__glyph {
		width: 68px;
		height: 68px;
		background: var(--ink);
		mask: var(--src) center / contain no-repeat;
	}

	.unicode-reveal__names {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.unicode-reveal__name {
		font-size: 20px;
		font-weight: 700;
		overflow-wrap: anywhere;
	}

	.unicode-reveal__cldr {
		font-size: 15px;
		color: var(--muted);
	}

	.unicode-reveal__facts {
		display: grid;
		grid-template-columns: 96px minmax(0, 1fr);
		gap: 6px 12px;
		margin: 0;
		font-size: 14px;
	}

	.unicode-reveal__term {
		color: var(--muted);
	}

	.unicode-reveal__value {
		margin: 0;
		font-weight: 600;
	}

	.unicode-reveal__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px;
	}

	.unicode-reveal__link {
		font-size: 15px;
		font-weight: 600;
	}
</style>
