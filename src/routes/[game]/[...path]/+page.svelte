<script lang="ts">
	import ArchivePage from '#lib/ui/pages/ArchivePage.svelte';
	import DayPage from '#lib/ui/pages/DayPage.svelte';
	import OverviewPage from '#lib/ui/pages/OverviewPage.svelte';
	import UnavailablePage from '#lib/ui/pages/UnavailablePage.svelte';
	import { useGame } from '#lib/ui/context.ts';

	let { data } = $props();

	const { game } = useGame();

	const puzzle = $derived(
		'puzzle' in data ? game.puzzles.find((p) => p.key === data.puzzle)! : game.puzzles[0]
	);
</script>

{#if data.page === 'overview'}
	<OverviewPage today={data.today} numbers={data.numbers} />
{:else if data.page === 'archive'}
	<ArchivePage {puzzle} today={data.today} />
{:else if data.page === 'day'}
	<DayPage {puzzle} day={data.day} />
{:else}
	<UnavailablePage {puzzle} />
{/if}
