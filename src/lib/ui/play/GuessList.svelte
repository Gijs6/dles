<script lang="ts">
	import type { Choice, Guess } from '#lib/board.ts';
	import Card from '#lib/ui/Card.svelte';
	import { useGame } from '#lib/ui/context.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import { outcomeTone } from '#lib/ui/tones.ts';

	let { guesses, choices, fresh }: { guesses: Guess[]; choices: Choice[] | null; fresh: string[] } =
		$props();

	const { t, href } = useGame();

	const detailed = $derived(
		guesses.some((g) => g.feedback.length || (!choices && g.label !== g.value))
	);

	const choiceSrc = (id: string) => choices?.find((c) => c.id === id)?.src;
</script>

<Card title={t.guesses}>
	{#if detailed}
		<ol class="guess-list">
			{#each guesses as guess (guess.value)}
				<li
					class="guess-list__row tone-{outcomeTone(guess.outcome)}"
					class:guess-list__row--fresh={fresh.includes(guess.value)}
				>
					{#if guess.src}
						<span class="guess-list__glyph" aria-hidden="true"
							><span class="guess-list__image" style:--src="url('{href(guess.src)}')"></span></span
						>
					{:else}
						<span class="marker">
							<Icon name={guess.outcome === 'miss' ? 'x' : 'go'} size={13} stroke={3} />
						</span>
					{/if}
					<span class="guess-list__body">
						<span class="guess-list__title">
							{#if guess.label && guess.label !== guess.value}
								<b class="guess-list__value">{guess.value}</b>
								<span class="guess-list__label">{guess.label}</span>
							{:else}
								{guess.value}
							{/if}
						</span>
						<span class="guess-list__meta tabular">
							{#if guess.outcome === 'partial'}
								<span class="guess-list__partial">{t.partial}</span>
							{:else}
								<span class="visually-hidden">{t.bad}</span>
							{/if}
							{#each guess.feedback as item, j (j)}
								{#if item.kind === 'value'}
									<span class="guess-list__info"
										><span class="visually-hidden">{item.label}: </span>{item.value}</span
									>
								{:else if item.kind === 'direction'}
									<span class="guess-list__info guess-list__info--strong">
										<Icon name={item.up ? 'up' : 'down'} size={14} stroke={2.6} />
										{item.up ? t.higher : t.lower}
									</span>
								{:else if item.kind === 'match'}
									<span
										class="guess-list__info guess-list__info--strong"
										class:guess-list__info--bad={!item.match}
									>
										<Icon name={item.match ? 'check' : 'x'} size={14} stroke={2.6} />
										{item.label}
									</span>
								{/if}
							{/each}
						</span>
					</span>
				</li>
			{/each}
		</ol>
	{:else}
		<ul class="guess-chips" aria-label={t.guesses}>
			{#each guesses as guess (guess.value)}
				{@const src = choiceSrc(guess.value)}
				<li
					class="guess-chips__chip tone-poor"
					class:guess-chips__chip--fresh={fresh.includes(guess.value)}
				>
					<span class="marker guess-chips__marker"><Icon name="x" size={13} stroke={3} /></span>
					<span class="visually-hidden">{t.bad}:</span>
					{#if src}<span class="guess-chips__image" style:--src="url('{href(src)}')"></span>{/if}
					<span>{guess.label ?? guess.value}</span>
				</li>
			{/each}
		</ul>
	{/if}
</Card>

<style>
	.guess-chips {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.guess-chips__chip {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		height: 34px;
		padding: 0 12px 0 6px;
		border-radius: var(--radius-pill);
		background: var(--chip);
		font-size: 15px;
	}

	.guess-chips__chip--fresh,
	.guess-list__row--fresh {
		animation: enter 0.35s ease-out;
	}

	.guess-chips__marker {
		width: 22px;
		height: 22px;
	}

	.guess-chips__image {
		flex: none;
		width: 20px;
		height: 20px;
		background: currentColor;
		mask: var(--src) center / contain no-repeat;
	}

	.guess-list {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.guess-list__row {
		display: flex;
		gap: 12px;
		padding: 8px 0;
	}

	.guess-list__row + .guess-list__row {
		border-top: 1px solid var(--divider);
	}

	.guess-list__glyph {
		display: grid;
		flex: none;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: var(--radius);
		background: var(--chip);
		box-shadow: inset 0 0 0 2px var(--tone);
	}

	.guess-list__image {
		width: 28px;
		height: 28px;
		background: var(--ink);
		mask: var(--src) center / contain no-repeat;
	}

	.guess-list__body {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
	}

	.guess-list__title {
		font-size: 15px;
		font-weight: 600;
		overflow-wrap: anywhere;
	}

	.guess-list__value {
		margin-right: 6px;
	}

	.guess-list__label {
		font-weight: 400;
	}

	.guess-list__meta {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin-top: 4px;
		font-size: 13px;
		color: var(--muted);
	}

	.guess-list__partial {
		font-weight: 600;
		color: var(--tone-text);
	}

	.guess-list__info {
		display: inline-flex;
		align-items: center;
		gap: 3px;
		height: 24px;
		padding: 0 8px;
		border-radius: var(--radius-pill);
		background: var(--chip);
	}

	.guess-list__info--strong {
		gap: 2px;
		font-weight: 600;
		color: var(--main-text);
	}

	.guess-list__info--bad {
		color: var(--miss-text);
	}
</style>
