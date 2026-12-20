<script lang="ts">
	import type { Fact, Hint } from '#lib/board.ts';
	import { useGame } from '#lib/ui/context.ts';

	let { hints }: { hints: Hint[] } = $props();

	const { t, locale, components, href } = useGame();

	const number = $derived(new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }));

	type Block =
		{ kind: 'facts'; facts: (Fact & { wide?: boolean })[] } | { kind: 'hint'; hint: Hint };

	const blocks = $derived.by(() => {
		const out: Block[] = [];
		const facts = (): Fact[] => {
			const last = out.at(-1);
			if (last?.kind === 'facts') return last.facts;
			const block: Block = { kind: 'facts', facts: [] };
			out.push(block);
			return block.facts;
		};
		for (const hint of hints) {
			if (hint.kind === 'fact') facts().push(hint.fact);
			else if (hint.kind === 'facts') facts().push(...hint.facts);
			else if (hint.kind === 'list') {
				const value = hint.items.length ? hint.items.join(', ') : t.none;
				facts().push({ label: hint.label, value, wide: true } as Fact);
			} else if (hint.kind === 'images' && !hint.images.length) {
				facts().push({ label: hint.label, value: null });
			} else out.push({ kind: 'hint', hint });
		}
		return out;
	});
</script>

{#snippet value(fact: Fact)}
	{#if fact.value === null || fact.value === ''}
		<span class="hint-list__unknown">{t.unknown}</span>
	{:else if typeof fact.value === 'number'}
		<data value={fact.value}>{number.format(fact.value)}</data>{#if fact.unit}&nbsp;{fact.unit}{/if}
	{:else}
		{fact.value}{#if fact.unit}&nbsp;{fact.unit}{/if}
	{/if}
{/snippet}

<div class="hint-list">
	{#each blocks as block, i (i)}
		{#if i > 0}<hr class="hint-list__divider" />{/if}
		{#if block.kind === 'facts'}
			<dl class="hint-list__facts">
				{#each block.facts as fact (fact.label)}
					<div
						class="hint-list__fact"
						class:hint-list__fact--wide={(fact as { wide?: boolean }).wide}
					>
						<dt class="hint-list__term">{fact.label}</dt>
						<dd class="hint-list__value tabular">{@render value(fact)}</dd>
					</div>
				{/each}
			</dl>
		{:else if block.hint.kind === 'images'}
			<div
				class="hint-list__images hint-list__images--{block.hint.variant}"
				role="group"
				aria-label={block.hint.label}
			>
				{#each block.hint.images as image (image.src)}
					<figure class="hint-list__figure">
						<img class="hint-list__image" src={href(image.src)} alt={image.alt} decoding="async" />
					</figure>
				{/each}
			</div>
		{:else if block.hint.kind === 'custom'}
			{@const Custom = components[block.hint.component]}
			{#if Custom}<Custom data={block.hint.data} />{/if}
		{/if}
	{/each}
</div>

<style>
	.hint-list {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.hint-list__divider {
		width: 100%;
		height: 1px;
		margin: 0;
		border: 0;
		background: var(--divider);
	}

	.hint-list__images {
		display: grid;
		gap: 12px;
		padding: 4px 0;
	}

	.hint-list__images--row {
		grid-template-columns: repeat(auto-fit, minmax(0, 1fr));
	}

	.hint-list__figure {
		display: flex;
		justify-content: center;
		height: 90px;
	}

	.hint-list__image {
		height: 100%;
		max-width: 100%;
		object-fit: contain;
	}

	.hint-list__images--feature {
		.hint-list__figure {
			height: auto;
		}

		.hint-list__image {
			height: auto;
			max-height: 260px;
			border-radius: 4px;
			background: var(--image-bg);
		}
	}

	.hint-list__facts {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 12px 16px;
		margin: 0;
	}

	.hint-list__fact {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.hint-list__fact--wide {
		grid-column: 1 / -1;
	}

	.hint-list__term {
		font-size: 12px;
		font-weight: 500;
		color: var(--muted);
	}

	.hint-list__value {
		margin: 0;
		font-size: 16px;
		font-weight: 600;
	}

	.hint-list__unknown {
		font-weight: 500;
		color: var(--muted);
	}

	@media (min-width: 768px) {
		.hint-list__images:not(.hint-list__images--feature) .hint-list__figure {
			height: 128px;
		}
	}
</style>
