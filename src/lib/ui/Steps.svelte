<script lang="ts">
	let { items }: { items: string[] } = $props();
</script>

<ol class="steps">
	{#each items as item, i (item)}
		<li class="steps__step"><span class="steps__number" aria-hidden="true">{i + 1}</span>{item}</li>
	{/each}
</ol>

<style>
	.steps {
		display: flex;
		flex-direction: column;
		gap: 8px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.steps__step {
		display: flex;
		align-items: center;
		gap: 12px;
		font-size: 15px;
	}

	.steps__number {
		display: grid;
		flex: none;
		place-items: center;
		width: 24px;
		height: 24px;
		border-radius: 50%;
		background: var(--tint);
		color: var(--main-text);
		font-size: 13px;
		font-weight: 700;
	}
</style>
