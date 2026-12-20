<script lang="ts">
	import { settings } from '#lib/ui/settings.svelte.ts';
	import Steps from '#lib/ui/Steps.svelte';
</script>

<p>Six Unicode puzzles every day: Name and Pick, each in Easy, Medium and Hard.</p>
<p>Name: see the character and type its official Unicode name. Every wrong guess tells you:</p>
<Steps
	items={['Its code point and the distance to the answer', 'Whether it is in the same block']}
/>
<p>Pick: read the name and choose the right character out of 8. Three wrong picks and you lose.</p>
<label class="unicodle-help__toggle">
	<input
		type="checkbox"
		class="unicodle-help__checkbox"
		checked={settings.extraNames}
		onchange={(e) => settings.set(e.currentTarget.checked)}
	/>
	<span>Show short names from CLDR, like "thumbs up", next to the official names</span>
</label>

<style>
	.unicodle-help__toggle {
		display: flex;
		align-items: flex-start;
		gap: 10px;
		font-size: 15px;
		cursor: pointer;
	}

	.unicodle-help__checkbox {
		flex: none;
		width: 18px;
		height: 18px;
		margin-top: 2px;
		accent-color: var(--main);
	}
</style>
