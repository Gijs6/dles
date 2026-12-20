<script lang="ts">
	import type { Choice, Guess } from '#lib/board.ts';
	import { useGame } from '#lib/ui/context.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import { outcomeTone } from '#lib/ui/tones.ts';

	let {
		choices,
		guesses,
		label,
		disabled,
		onpick
	}: {
		choices: Choice[];
		guesses: Guess[];
		label: string;
		disabled: boolean;
		onpick: (id: string) => void;
	} = $props();

	const { t, href } = useGame();
</script>

<ul class="choice-grid">
	{#each choices as choice (choice.id)}
		{@const picked = guesses.find((g) => g.value === choice.id)}
		<li>
			<button
				type="button"
				class="choice-grid__choice {picked ? `choice-grid__choice--${picked.outcome}` : ''}"
				disabled={disabled || !!picked}
				aria-label="{label} {Number(choice.id) + 1}{picked
					? `, ${picked.outcome === 'hit' ? t.good : t.bad}`
					: ''}"
				onclick={() => onpick(choice.id)}
			>
				<span class="choice-grid__glyph" style:--src="url('{href(choice.src)}')"></span>
				{#if picked}
					<span class="marker choice-grid__badge tone-{outcomeTone(picked.outcome)}"
						><Icon name={picked.outcome === 'hit' ? 'check' : 'x'} size={14} stroke={3} /></span
					>
				{/if}
			</button>
		</li>
	{/each}
</ul>

<style>
	.choice-grid {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 8px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.choice-grid__choice {
		position: relative;
		display: grid;
		place-items: center;
		width: 100%;
		aspect-ratio: 1;
		padding: 14%;
		border: 0;
		border-radius: var(--radius);
		background: var(--chip);
		color: var(--ink);
		cursor: pointer;

		&:hover:not(:disabled) {
			background: var(--tint);
		}

		&:disabled {
			cursor: default;
		}
	}

	.choice-grid__choice--miss {
		opacity: 0.45;
	}

	.choice-grid__choice--hit {
		background: var(--tint);
		box-shadow: inset 0 0 0 2px var(--hit);
	}

	.choice-grid__glyph {
		display: block;
		width: 100%;
		height: 100%;
		background: currentColor;
		mask: var(--src) center / contain no-repeat;
	}

	.choice-grid__badge {
		position: absolute;
		top: 6px;
		right: 6px;
	}
</style>
