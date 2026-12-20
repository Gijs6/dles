<script lang="ts">
	let { marks, max, label }: { marks: string[]; max: number; label: string } = $props();
</script>

<div class="dots">
	<span class="dots__row" aria-hidden="true">
		{#each { length: max }, i (i)}
			<span class="dots__dot {marks[i] ?? 'dots__dot--empty'}"></span>
		{/each}
	</span>
	<span class="visually-hidden">{label}</span>
</div>

<style>
	.dots {
		display: flex;
	}

	.dots__row {
		display: flex;
		gap: 8px;
	}

	.dots__dot {
		width: 18px;
		height: 18px;
		border-radius: 50%;
		background: var(--tone);
		box-shadow: var(--dot-edge, none);
	}

	.dots__dot--empty {
		background: var(--dot-empty, none);
		box-shadow: inset 0 0 0 2px var(--dot-ring, var(--ring));
	}
</style>
