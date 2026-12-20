<script lang="ts">
	import './base.css';
	import { onMount, untrack, type Snippet } from 'svelte';
	import { dev } from '$app/env';
	import type { GameConfig, PuzzleConfig } from '#lib/config.ts';
	import { LOCALES, STRINGS } from '#lib/i18n.ts';
	import { setGameContext, type GameContext, type GameUi } from './context.ts';
	import DevPanel from './DevPanel.svelte';
	import Dialog from './Dialog.svelte';
	import StatsView from './StatsView.svelte';
	import { settings } from './settings.svelte.ts';
	import { clearLegacyStorage, PuzzleStore } from './store.svelte.ts';
	import { favicon, themeVars } from './theme.ts';

	let {
		game,
		base,
		names,
		ui,
		children
	}: {
		game: GameConfig;
		base: string;
		names: Record<string, string[]>;
		ui: GameUi;
		children: Snippet;
	} = $props();

	let helpOpen = $state(false);
	let statsOpen = $state(false);
	let statsFor = $state<string | null>(null);
	let devOpen = $state(false);

	const context: GameContext = untrack(() => {
		const t = STRINGS[game.lang];
		const href = (path: string) => (base + path).replace(/(.)\/$/, '$1') || '/';
		return {
			game,
			base,
			t,
			locale: LOCALES[game.lang],
			names,
			components: ui.components ?? {},
			stores: Object.fromEntries(game.puzzles.map((p) => [p.key, new PuzzleStore(p)])),
			href,
			puzzleHref: (puzzle: PuzzleConfig, path = '') =>
				href(`${puzzle.key ? `/${puzzle.key}` : ''}${path}`),
			openHelp: () => (helpOpen = true),
			openStats: (puzzle) => {
				statsFor = puzzle;
				statsOpen = true;
			}
		};
	});
	setGameContext(context);

	const Help = $derived(ui.help);

	onMount(() => {
		for (const store of Object.values(context.stores)) store.load();
		clearLegacyStorage(game.legacyStorageKeys);
		settings.load();
	});
</script>

<svelte:head>
	<title>{game.name}</title>
	<meta name="description" content={game.description} />
	<meta name="theme-color" content={game.main} />
	<link rel="icon" type="image/svg+xml" href={favicon(game)} />
	<meta property="og:title" content={game.name} />
	<meta property="og:description" content={game.description} />
	<meta property="og:type" content="website" />
	<meta property="og:locale" content={context.locale.replace('-', '_')} />
	{@html `<style>:root { ${themeVars(game)} }</style>`}
</svelte:head>

{@render children()}

<Dialog bind:open={helpOpen} title={context.t.howTo(game.name)} close={context.t.close}>
	<Help />
</Dialog>

<Dialog bind:open={statsOpen} title={context.t.stats} close={context.t.close}>
	<StatsView puzzle={statsFor} />
</Dialog>

{#if dev}
	<button
		type="button"
		class="shell__dev"
		aria-label={context.t.dev}
		onclick={() => (devOpen = true)}>dev</button
	>
	<Dialog bind:open={devOpen} title={context.t.dev} close={context.t.close}>
		<DevPanel />
	</Dialog>
{/if}

<style>
	.shell__dev {
		position: fixed;
		top: 4px;
		left: 50%;
		z-index: 20;
		padding: 2px 8px;
		border: 0;
		border-radius: 10px;
		background: var(--ink);
		color: var(--card);
		font-size: 12px;
		opacity: 0.35;
		cursor: pointer;

		&:hover {
			opacity: 1;
		}
	}
</style>
