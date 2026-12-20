<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { page } from '$app/state';
	import { today } from '#lib/day.ts';
	import { fetchDevAnswer } from './api.ts';
	import { useGame } from './context.ts';
	import GuessField from '#lib/ui/play/GuessField.svelte';

	const { game, t, base, stores } = useGame();

	let status = $state('');

	const current = $derived((page.data as { puzzle?: string }).puzzle ?? game.puzzles[0].key);
	const puzzle = $derived(game.puzzles.find((p) => p.key === current)!);

	async function setAnswer(name: string | null) {
		const answer = await fetchDevAnswer(base, current, name);
		stores[current].forget(today());
		await invalidateAll();
		status = answer ?? '–';
		return answer !== null;
	}

	function clearToday() {
		for (const store of Object.values(stores)) store.forget(today());
		status = t.devClearToday;
	}

	function clearAll() {
		for (const store of Object.values(stores)) store.forget();
		status = t.devClearAll;
	}
</script>

<button type="button" class="button button--secondary" onclick={clearToday}
	>{t.devClearToday}</button
>
<button type="button" class="button button--secondary" onclick={clearAll}>{t.devClearAll}</button>
{#if puzzle.kind === 'guess'}
	<GuessField
		id="dev-answer"
		label={t.devAnswer}
		submit="Go"
		listLabel={t.suggestions}
		autofocus={false}
		onguess={setAnswer}
	/>
	<button type="button" class="button button--secondary" onclick={() => setAnswer(null)}
		>{t.devReset}</button
	>
{/if}
{#if status}<p class="dev-panel__status" role="status">{status}</p>{/if}

<style>
	.dev-panel__status {
		font-size: 14px;
		color: var(--muted);
	}
</style>
