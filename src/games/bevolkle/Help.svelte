<script lang="ts">
	import Steps from '#lib/ui/Steps.svelte';
</script>

<p>Heeft de nieuwe gemeente meer of minder inwoners dan de vorige?</p>
<p>Elke goede keuze verlengt je reeks. Bij de eerste fout stopt het spel.</p>
<Steps
	items={[
		'Kies Meer of Minder',
		'De nieuwe gemeente wordt de volgende vergelijking',
		'Evenveel inwoners telt altijd als goed'
	]}
/>
<p>Hoe verder je komt, hoe dichter de aantallen bij elkaar liggen.</p>
