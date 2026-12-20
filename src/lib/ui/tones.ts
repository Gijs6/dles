import type { Outcome } from '#lib/board.ts';

export type Tone = 'neutral' | 'top' | 'good' | 'fair' | 'poor';

export function pointsTone(points: number): Tone {
	return points >= 90 ? 'top' : points >= 60 ? 'good' : points >= 30 ? 'fair' : 'poor';
}

export function outcomeTone(outcome: Outcome): Tone {
	return outcome === 'hit' ? 'top' : outcome === 'partial' ? 'good' : 'poor';
}
