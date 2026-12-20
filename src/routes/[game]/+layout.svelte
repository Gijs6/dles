<script lang="ts">
	import Shell from '#lib/ui/Shell.svelte';
	import { findGame } from '#games/config.ts';
	import { UI } from '#games/ui.ts';

	let { data, children } = $props();

	const game = $derived(findGame(data.id)!);
</script>

{#key data.id}
	<Shell {game} base={data.base} names={data.names} ui={UI[data.id]}>
		{@render children()}
	</Shell>
{/key}
