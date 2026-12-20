<script lang="ts">
	import type { MaskToken } from '#lib/board.ts';

	let { mask, answer, label }: { mask: MaskToken[] | null; answer: string | null; label: string } =
		$props();

	const tokens = $derived<MaskToken[]>(
		answer
			? [...answer].map((c) =>
					c === ' '
						? { type: 'space' }
						: /\p{L}/u.test(c)
							? { type: 'letter', char: c }
							: { type: 'mark', char: c }
				)
			: (mask ?? [])
	);

	const words = $derived.by(() => {
		const out: MaskToken[][] = [[]];
		for (const token of tokens) {
			if (token.type === 'space') out.push([]);
			else out.at(-1)!.push(token);
		}
		return out;
	});

	const letters = $derived(tokens.filter((t) => t.type === 'letter').length);
	const size = $derived(letters > 14 ? 'small' : letters > 9 ? 'medium' : 'large');
</script>

<span class="name-mask name-mask--{size}" role="img" aria-label={label}>
	{#each words as word, w (w)}
		<span class="name-mask__word">
			{#each word as token, i (i)}
				{#if token.type === 'mark'}
					<span class="name-mask__mark">{token.char}</span>
				{:else if token.type === 'letter'}
					<span class="name-mask__slot" class:name-mask__slot--open={token.char !== null && !answer}
						>{token.char ?? ''}</span
					>
				{/if}
			{/each}
		</span>
	{/each}
</span>

<style>
	.name-mask {
		--slot: 34px;
		--size: 28px;
		--gap: 8px;
		display: flex;
		flex-wrap: wrap;
		gap: 10px 18px;
	}

	.name-mask--medium {
		--slot: 26px;
		--size: 22px;
		--gap: 6px;
	}

	.name-mask--small {
		--slot: 20px;
		--size: 17px;
		--gap: 4px;
	}

	.name-mask__word {
		display: flex;
		gap: var(--gap);
	}

	.name-mask__slot,
	.name-mask__mark {
		display: grid;
		place-items: end center;
		width: var(--slot);
		height: calc(var(--slot) * 1.3);
		padding-bottom: 6px;
		font-size: var(--size);
		font-weight: 700;
		line-height: 1;
		text-transform: uppercase;
	}

	.name-mask__slot {
		border-bottom: 3px solid var(--on-band-line);
	}

	.name-mask__slot--open {
		border-radius: 4px 4px 0 0;
		border-bottom-color: var(--accent);
		background: var(--accent);
		color: var(--on-accent);
	}

	.name-mask__mark {
		width: auto;
		color: var(--on-band-muted);
	}

	@media (min-width: 768px) {
		.name-mask--medium {
			--slot: 30px;
			--size: 25px;
		}
	}
</style>
