<script lang="ts">
	import Steps from '#lib/ui/Steps.svelte';
</script>

<p>Schat hoe lang de snelste treinreis duurt. Je krijgt elke dag vijf ritten, van kort tot lang.</p>
<p>Per rit krijg je tot 100 punten:</p>
<Steps
	items={[
		'Precies goed: 100 punten',
		'Hoe verder je ernaast zit, hoe minder',
		'Zit je de helft ernaast: 0 punten'
	]}
/>
<p>Na de laatste rit zie je per rit de route, met elke trein en overstap.</p>
