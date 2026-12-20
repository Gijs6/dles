<script lang="ts">
	import Steps from '#lib/ui/Steps.svelte';
</script>

<p>
	Je ziet een stuk uit de Binas (havo/vwo, 7e editie): een tabel, figuur of formuleblad. Het nummer
	en de titel zijn weggelaten. Raad het tabelnummer, zoals <b>35B3</b>.
</p>
<Steps
	items={[
		'Bij elke foute gok komt een groter deel van de pagina tevoorschijn',
		'Je hoort of de goede tabel verder of eerder in de Binas staat',
		'Goed hoofdnummer maar verkeerd onderdeel (35A in plaats van 35B3)? Dan wordt het geel',
		'Na vijf foute gokken krijg je de titel als hint'
	]}
/>
<p>Je hebt zes pogingen.</p>
