<script lang="ts">
	import { useGame } from './context.ts';
	import Icon from './Icon.svelte';

	let {
		text,
		label,
		full = false,
		secondary = false,
		disabled = false
	}: {
		text: () => string;
		label: string;
		full?: boolean;
		secondary?: boolean;
		disabled?: boolean;
	} = $props();

	const { t } = useGame();

	let copied = $state(false);

	async function copy() {
		try {
			await navigator.clipboard.writeText(text());
			copied = true;
			setTimeout(() => (copied = false), 2000);
		} catch {}
	}
</script>

<button
	type="button"
	class="button"
	class:button--full={full}
	class:button--secondary={secondary}
	{disabled}
	onclick={copy}
>
	<Icon name={copied ? 'check' : 'copy'} size={20} stroke={2.4} />
	{copied ? t.copied : label}
</button>
<span class="visually-hidden" role="status">{copied ? t.copied : ''}</span>
