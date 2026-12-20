import type { GameConfig, PuzzleConfig } from './config.ts';
import { puzzleLabel } from './config.ts';
import type { Board } from './board.ts';

export function shareText(game: GameConfig, puzzle: PuzzleConfig, board: Board): string {
	const label = puzzleLabel(puzzle);
	const result = board.result!;
	const head = `${[`${game.name} #${board.number}`, label].filter(Boolean).join(' ')}: ${result.label}`;
	return `${head}\n${result.emoji}\n${game.domain}`;
}

export function shareDay(
	game: GameConfig,
	number: number,
	played: { puzzle: PuzzleConfig; board: Board }[],
	summary: string
): string {
	const lines = played.map(
		({ puzzle, board }) => `${puzzleLabel(puzzle)}: ${board.result!.label} ${board.result!.emoji}`
	);
	return [`${game.name} #${number}: ${summary}`, ...lines, game.domain].join('\n');
}
