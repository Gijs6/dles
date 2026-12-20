<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon from './Icon.svelte';

	let {
		open = $bindable(false),
		title,
		close,
		children
	}: { open?: boolean; title: string; close: string; children: Snippet } = $props();

	const id = $props.id();
	let dialog: HTMLDialogElement;

	$effect(() => {
		if (open && !dialog.open) dialog.showModal();
		else if (!open && dialog.open) dialog.close();
	});
</script>

<dialog
	class="dialog"
	bind:this={dialog}
	aria-labelledby="{id}-title"
	onclose={() => (open = false)}
	onclick={(event) => {
		if (event.target === dialog) dialog.close();
	}}
>
	<div class="dialog__handle" aria-hidden="true"></div>
	<header class="dialog__header">
		<h2 class="dialog__title" id="{id}-title">{title}</h2>
		<button type="button" class="dialog__close" aria-label={close} onclick={() => dialog.close()}>
			<Icon name="x" size={22} />
		</button>
	</header>
	<div class="dialog__body">
		{#if open}
			{@render children()}
		{/if}
	</div>
</dialog>

<style>
	.dialog {
		width: 100%;
		max-width: 100%;
		max-height: 88vh;
		margin: auto auto 0;
		padding: 0;
		overflow-y: auto;
		border: 0;
		border-radius: 16px 16px 0 0;
		background: var(--card);
		color: var(--ink);
		box-shadow: var(--shadow-high);

		&::backdrop {
			background: var(--scrim);
		}
	}

	.dialog__handle {
		width: 40px;
		height: 4px;
		margin: 8px auto 0;
		border-radius: 2px;
		background: var(--ring);
	}

	.dialog__header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 16px 8px 8px 20px;
	}

	.dialog__title {
		font-size: 20px;
		font-weight: 700;
	}

	.dialog__close {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: none;
		cursor: pointer;

		&:hover {
			background: var(--chip);
		}
	}

	.dialog__body {
		display: flex;
		flex-direction: column;
		gap: 16px;
		padding: 4px 20px 28px;
	}

	@media (min-width: 768px) {
		.dialog {
			width: 480px;
			margin: 90px auto auto;
			border-radius: 10px;
		}

		.dialog__handle {
			display: none;
		}
	}
</style>
