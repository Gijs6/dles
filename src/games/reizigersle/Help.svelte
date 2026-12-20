<script lang="ts">
	import Steps from '#lib/ui/Steps.svelte';
</script>

<p>Heeft het nieuwe station meer of minder reizigers dan het vorige?</p>
<p>Elke goede keuze verlengt je reeks. Bij de eerste fout stopt het spel.</p>
<Steps
	items={[
		'Kies Meer of Minder',
		'Het nieuwe station wordt de volgende vergelijking',
		'Evenveel reizigers telt altijd als goed'
	]}
/>
<p>
	Het gaat om in- en uitstappers op een gemiddelde werkdag in 2025, alleen in NS-treinen. Reizigers
	van Arriva, Keolis en andere vervoerders tellen niet mee. Daardoor scoort een station als
	Leeuwarden lager dan je misschien denkt.
</p>
