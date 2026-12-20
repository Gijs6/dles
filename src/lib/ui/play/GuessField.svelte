<script lang="ts">
	import type { Suggestion } from '#lib/board.ts';

	let {
		id,
		label,
		submit,
		pending = false,
		error = null,
		source = null,
		noResults = '',
		listLabel,
		placeholder = '',
		mode = 'text',
		transform = (value: string) => value,
		autofocus = true,
		onguess
	}: {
		id: string;
		label: string;
		submit: string;
		pending?: boolean;
		error?: string | null;
		source?: ((query: string) => Promise<Suggestion[]> | Suggestion[]) | null;
		noResults?: string;
		listLabel: string;
		placeholder?: string;
		mode?: 'text' | 'numeric';
		transform?: (value: string) => string;
		autofocus?: boolean;
		onguess: (value: string) => Promise<boolean> | boolean;
	} = $props();

	let value = $state('');
	let open = $state(false);
	let active = $state(-1);
	let results = $state<Suggestion[]>([]);
	let input: HTMLInputElement;
	let request = 0;

	async function refresh() {
		active = -1;
		const query = value.trim();
		if (!source || (query.match(/[\p{L}\p{N}]/gu) ?? []).length < 2) {
			results = [];
			open = false;
			return;
		}
		const mine = ++request;
		const found = await source(query);
		if (mine !== request || value.trim() !== query) return;
		results = found;
		open = document.activeElement === input;
	}

	function close() {
		open = false;
		active = -1;
	}

	async function send(guess: string) {
		const clean = transform(guess.trim());
		if (!clean || pending) return;
		value = clean;
		request++;
		close();
		if (await onguess(clean)) {
			value = '';
			results = [];
		}
		requestAnimationFrame(() => input?.focus());
	}

	function onsubmit(event: SubmitEvent) {
		event.preventDefault();
		if (open && active >= 0 && results[active]) send(results[active].value);
		else if (open && results.length === 1) send(results[0].value);
		else send(value);
	}

	function onkeydown(event: KeyboardEvent) {
		if (!source) return;
		if (event.key === 'ArrowDown') {
			event.preventDefault();
			open = results.length > 0 || open;
			active = Math.min(active + 1, results.length - 1);
		} else if (event.key === 'ArrowUp') {
			event.preventDefault();
			active = Math.max(active - 1, -1);
		} else if (event.key === 'Escape' || event.key === 'Tab') {
			close();
		}
	}

	$effect(() => {
		if (active >= 0)
			document.getElementById(`${id}-option-${active}`)?.scrollIntoView({ block: 'nearest' });
	});

	function focusOnMount(node: HTMLInputElement) {
		if (
			autofocus &&
			matchMedia('(min-width: 768px)').matches &&
			!document.querySelector('dialog[open]')
		) {
			requestAnimationFrame(() => node.focus());
		}
	}
</script>

<form class="guess-field" {onsubmit} novalidate>
	<div class="field guess-field__field">
		<label class="field__label" for="{id}-input">{label}</label>
		<input
			bind:this={input}
			bind:value
			{@attach focusOnMount}
			id="{id}-input"
			class="field__input"
			type="text"
			inputmode={mode}
			role={source ? 'combobox' : undefined}
			aria-expanded={source ? open : undefined}
			aria-controls={source ? `${id}-list` : undefined}
			aria-autocomplete={source ? 'list' : undefined}
			aria-activedescendant={active >= 0 ? `${id}-option-${active}` : undefined}
			{placeholder}
			autocomplete="off"
			autocapitalize="off"
			spellcheck="false"
			readonly={pending}
			aria-invalid={error ? true : undefined}
			aria-describedby={error ?? undefined}
			oninput={refresh}
			onfocus={refresh}
			onblur={close}
			{onkeydown}
		/>
		{#if source}
			<ul
				id="{id}-list"
				class="guess-field__list"
				role="listbox"
				aria-label={listLabel}
				hidden={!open}
			>
				{#each results as result, i (result.value)}
					<li
						id="{id}-option-{i}"
						class="guess-field__option"
						class:guess-field__option--active={i === active}
						role="option"
						aria-selected={i === active}
						onmousedown={(event) => {
							event.preventDefault();
							send(result.value);
						}}
					>
						<span>{result.value}</span>
						{#if result.extra}<span class="guess-field__extra">{result.extra}</span>{/if}
					</li>
				{:else}
					<li
						class="guess-field__option guess-field__option--empty"
						role="option"
						aria-selected="false"
						aria-disabled="true"
					>
						{noResults}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
	<button type="submit" class="button" aria-disabled={pending || undefined}>{submit}</button>
</form>

<style>
	.guess-field {
		display: flex;
		align-items: flex-end;
		gap: 14px;
		width: 100%;
	}

	.guess-field__field {
		position: relative;
	}

	.guess-field__list {
		position: absolute;
		inset: auto 0 calc(100% + 8px);
		z-index: 10;
		max-height: min(18rem, 50vh);
		margin: 0;
		padding: 4px 0;
		overflow-y: auto;
		list-style: none;
		border-radius: var(--radius);
		background: var(--card);
		box-shadow: var(--shadow-high);

		&[hidden] {
			display: none;
		}
	}

	.guess-field__option {
		display: flex;
		flex-direction: column;
		padding: 8px 14px;
		font-size: 15px;
		cursor: pointer;

		&:hover {
			background: var(--tint);
			color: var(--main-text);
		}
	}

	.guess-field__option--active {
		background: var(--tint);
		color: var(--main-text);
	}

	.guess-field__option--empty {
		color: var(--muted);
		cursor: default;

		&:hover {
			background: none;
			color: var(--muted);
		}
	}

	.guess-field__extra {
		font-size: 13px;
		color: var(--muted);
	}

	@media (min-width: 768px) {
		.guess-field__list {
			inset: calc(100% + 8px) 0 auto;
		}
	}
</style>
