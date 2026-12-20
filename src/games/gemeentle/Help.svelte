<script lang="ts">
	import Steps from '#lib/ui/Steps.svelte';
</script>

<p>Raad de Nederlandse gemeente van de dag. Je hebt 6 pogingen.</p>
<p>Je begint met de vlag en het wapen. Na elke foute gok krijg je een extra hint:</p>
<Steps items={['Burgemeester', 'Inwoners en oppervlakte', 'Provincie', 'Kaart', 'Buurgemeenten']} />
<p>Na twee foute gokken worden ook letters van de naam zichtbaar.</p>
