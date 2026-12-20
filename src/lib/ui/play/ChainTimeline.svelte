<script lang="ts">
	import type { ChainStep } from '#lib/board.ts';
	import { useGame } from '#lib/ui/context.ts';
	import Icon from '#lib/ui/Icon.svelte';

	let {
		steps,
		unit,
		more,
		less,
		fresh
	}: { steps: ChainStep[]; unit: string; more: string; less: string; fresh: number } = $props();

	const { t, locale } = useGame();
	const number = $derived(new Intl.NumberFormat(locale));
</script>

<ol class="chain-timeline">
	{#each steps as step, i (step.name)}
		{@const tone = step.correct === null ? 'tone-neutral' : step.correct ? 'tone-top' : 'tone-poor'}
		<li
			class="chain-timeline__step {tone}"
			class:chain-timeline__step--missed={step.correct === false}
			class:chain-timeline__step--fresh={i > fresh}
		>
			{#if i < steps.length - 1}<span class="chain-timeline__line" aria-hidden="true"></span>{/if}
			<span
				class="marker chain-timeline__node"
				class:chain-timeline__node--start={step.correct === null}
			>
				{#if step.correct !== null}<Icon
						name={step.correct ? 'check' : 'x'}
						size={13}
						stroke={3}
					/>{/if}
			</span>
			<span class="chain-timeline__what">
				<span class="chain-timeline__name">{step.name}</span>
				<span class="chain-timeline__value"
					>{step.label ?? [number.format(step.value ?? 0), unit].filter(Boolean).join(' ')}</span
				>
			</span>
			{#if step.answer}
				<span class="chain-timeline__answer">
					<Icon name={step.answer === 'more' ? 'up' : 'down'} size={15} stroke={2.6} />
					{step.answer === 'more' ? more.toLowerCase() : less.toLowerCase()}
					<span class="visually-hidden">, {step.correct ? t.good : t.bad}</span>
				</span>
			{:else}
				<span class="chain-timeline__begin">{t.start}</span>
			{/if}
		</li>
	{/each}
</ol>

<style>
	.chain-timeline {
		display: flex;
		flex-direction: column;
		gap: 4px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.chain-timeline__step {
		position: relative;
		display: grid;
		grid-template-columns: 24px minmax(0, 1fr) auto;
		align-items: center;
		gap: 12px;
		margin: 0 -8px;
		padding: 6px 8px;
		border-radius: var(--radius);
	}

	.chain-timeline__step--missed {
		background: var(--tone-soft);
	}

	.chain-timeline__step--fresh {
		animation: enter 0.35s ease-out;
	}

	.chain-timeline__line {
		position: absolute;
		top: 30px;
		bottom: -10px;
		left: 19px;
		width: 2px;
		background: var(--tint);
	}

	.chain-timeline__node {
		position: relative;
		z-index: 1;
	}

	.chain-timeline__node--start {
		border: 2px solid var(--main-text);
		background: var(--card);
	}

	.chain-timeline__what {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.chain-timeline__name {
		font-size: 15px;
		font-weight: 600;
	}

	.chain-timeline__value {
		font-size: 13px;
		color: var(--muted);
	}

	.chain-timeline__answer {
		display: inline-flex;
		align-items: center;
		gap: 3px;
		font-size: 14px;
		font-weight: 600;
		color: var(--tone-text);
	}

	.chain-timeline__begin {
		font-size: 13px;
		color: var(--muted);
	}
</style>
