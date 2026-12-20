<script lang="ts">
	import { page } from '$app/state';
</script>

<svelte:head>
	<title>{page.status}</title>
</svelte:head>

<main style="font-family: system-ui, sans-serif; padding: 2rem; text-align: center">
	<h1>{page.status}</h1>
</main>
