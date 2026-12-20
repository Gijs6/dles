<script lang="ts">
	let { data }: { data: { path: string; title: string } } = $props();
</script>

<p class="binas-title">
	{#if data.path}<span class="binas-title__path">{data.path}</span>{/if}
	<span class="binas-title__title">{data.title}</span>
</p>

<style>
	.binas-title {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		margin: 0;
		padding: 28px 12px;
		text-align: center;
	}

	.binas-title__path {
		font-size: 15px;
		font-weight: 600;
		color: var(--muted);
	}

	.binas-title__title {
		font-size: 26px;
		font-weight: 700;
		line-height: 1.2;
		letter-spacing: -0.01em;
		color: var(--main-text);
		text-wrap: balance;
	}
</style>
