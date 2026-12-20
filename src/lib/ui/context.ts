import { getContext, setContext, type Component } from 'svelte';
import type { GameConfig, PuzzleConfig } from '#lib/config.ts';
import type { Strings } from '#lib/i18n.ts';
import type { PuzzleStore } from './store.svelte.ts';

export type Components = Record<string, Component<{ data: any }>>;

export interface GameUi {
	help: Component;
	components?: Components;
}

export interface GameContext {
	game: GameConfig;
	base: string;
	t: Strings;
	locale: string;
	names: Record<string, string[]>;
	stores: Record<string, PuzzleStore>;
	components: Components;
	href: (path: string) => string;
	puzzleHref: (puzzle: PuzzleConfig, path?: string) => string;
	openStats: (puzzle: string | null) => void;
	openHelp: () => void;
}

const KEY = Symbol('game');

export function setGameContext(context: GameContext) {
	setContext(KEY, context);
}

export function useGame(): GameContext {
	return getContext<GameContext>(KEY);
}
