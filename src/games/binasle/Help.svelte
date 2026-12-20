<script lang="ts">
	import Steps from '#lib/ui/Steps.svelte';
</script>

<p>
	Elke dag vier puzzels over de Binas (havo/vwo, 7e editie). Een tabel is ook een figuur of
	formuleblad.
</p>
<p>
	<b>Tegels</b>: je ziet een stuk van een tabel, zonder nummer en titel. Raad het tabelnummer, zoals
	<b>35B3</b>. Je hebt zes pogingen.
</p>
<Steps
	items={[
		'Bij elke foute gok komt een groter deel van de pagina tevoorschijn',
		'Je hoort of de goede tabel verder of eerder in de Binas staat',
		'Goed hoofdnummer maar verkeerd onderdeel (35A in plaats van 35B3)? Dan wordt het geel',
		'Na vijf foute gokken krijg je de titel als hint'
	]}
/>
<p>
	<b>Titel</b>: je krijgt de titel en raadt het nummer. Na drie foute gokken zie je het vak, na vijf
	de pagina.
</p>
<p>
	<b>Volgorde</b>: zet zes tabellen in de volgorde waarin ze in de Binas staan. Na elke poging zie
	je welke op de goede plek staan. Vijf pogingen.
</p>
<p>
	<b>Eerder of later</b>: staat de nieuwe tabel eerder of later in de Binas dan de vorige? Hoe lang
	houd je het vol?
</p>
