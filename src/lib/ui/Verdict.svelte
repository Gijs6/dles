<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon from './Icon.svelte';
	import type { Tone } from './tones.ts';

	let {
		tone,
		title = '',
		text = '',
		points = null,
		unit = '',
		progress
	}: {
		tone: Tone;
		title?: string;
		text?: string;
		points?: number | null;
		unit?: string;
		progress?: Snippet;
	} = $props();
</script>

<div class="verdict tone-{tone}" class:verdict--bare={!title} role="status">
	{#if points !== null}
		<span class="verdict__mark tabular" aria-hidden="true">{points}</span>
		<span class="visually-hidden">{points} {unit}</span>
	{:else if tone !== 'neutral'}
		<span class="verdict__mark"
			><Icon name={tone === 'poor' ? 'x' : 'check'} size={28} stroke={3.2} /></span
		>
	{/if}
	{#if title}
		<span class="verdict__text">
			<b class="verdict__title">{title}</b>
			{#if text}<span>{text}</span>{/if}
		</span>
	{/if}
	{#if progress}
		<span class="verdict__progress">{@render progress()}</span>
	{/if}
</div>

<style>
	.verdict {
		display: flex;
		align-items: center;
		gap: 14px;
		min-height: 72px;
		padding: 14px 16px;
		border-radius: var(--radius);
		background: var(--tone-soft);
		color: var(--ink);
	}

	.verdict__mark {
		display: grid;
		flex: none;
		place-items: center;
		min-width: 36px;
		color: var(--tone-text);
		font-size: 32px;
		font-weight: 800;
		line-height: 1;
	}

	.verdict__text {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
		font-size: 15px;
	}

	.verdict__title {
		font-size: 17px;
		color: var(--tone-text);
	}

	.verdict__progress {
		flex: none;
		margin-left: auto;
	}

	.verdict--bare {
		justify-content: center;

		.verdict__progress {
			margin-left: 0;
		}
	}
</style>
