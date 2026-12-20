import type { Lang } from './i18n.ts';

export type Kind = 'guess' | 'chain' | 'estimate';

export interface GuessText {
	question?: string;
	label: string;
	placeholder?: string;
	submit: string;
	invalid: string;
	duplicate: string;
	noResults?: string;
	hints?: string;
	reveal: string;
}

export interface ChainText {
	question: (next: string, current: string) => string;
	unit: string;
}

export interface EstimateText {
	question: string;
}

export interface Variant {
	mode: string;
	level: string;
}

interface PuzzleBase {
	key: string;
	id: string;
	variant: Variant | null;
	countdown: string;
}

export type GuessConfig = PuzzleBase & { kind: 'guess'; max: number; text: GuessText };
export type ChainConfig = PuzzleBase & { kind: 'chain'; text: ChainText };
export type EstimateConfig = PuzzleBase & { kind: 'estimate'; rounds: number; text: EstimateText };

export type PuzzleConfig = GuessConfig | ChainConfig | EstimateConfig;

export interface GameConfig {
	id: string;
	name: string;
	domain: string;
	lang: Lang;
	description: string;
	epoch: string;
	main: string;
	accent: string;
	puzzles: PuzzleConfig[];
	legacyStorageKeys: string[];
}

export function defineGame(config: GameConfig): GameConfig {
	return config;
}

export function puzzleLabel(puzzle: PuzzleConfig): string | null {
	return puzzle.variant ? `${puzzle.variant.mode} ${puzzle.variant.level}` : null;
}

export function gameUrl(game: GameConfig): string {
	return `https://${game.domain}`;
}
