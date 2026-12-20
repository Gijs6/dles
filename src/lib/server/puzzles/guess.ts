import type {
	Board,
	Choice,
	Feedback,
	Guess,
	GuessView,
	Hint,
	MoveOutcome,
	Outcome,
	Suggestion
} from '#lib/board.ts';
import type { GameConfig, PuzzleConfig } from '#lib/config.ts';
import { addDays } from '#lib/day.ts';
import { normalize } from '#lib/names.ts';
import type { ImageCache } from '#lib/server/images.ts';
import { maskName } from '#lib/server/mask.ts';
import { Puzzle, type ImageRequest, type ImageResponse } from './puzzle.ts';

export interface ImageSource {
	slot: string;
	url: string | null | undefined;
	alt: string;
}

export type HintSource =
	| Exclude<Hint, { kind: 'images' }>
	| { kind: 'images'; label: string; variant: 'row' | 'feature'; images: ImageSource[] };

export interface Judgement {
	outcome: Exclude<Outcome, 'hit'>;
	feedback: Feedback[];
}

export interface Stage {
	date: string;
	wrong: number;
	done: boolean;
}

export interface GuessDef<E> {
	entries: E[];
	answer: (date: string) => E;
	value: (entry: E) => string;
	keys?: (entry: E) => string[];
	label?: (entry: E) => string | null;
	answerLabel?: (entry: E) => string;
	normalize?: (value: string) => string;
	input?: 'search' | 'code';
	search?: (query: string, extra: boolean) => Suggestion[];
	choices?: (answer: E, date: string) => E[];
	judge?: (guess: E, answer: E) => Judgement;
	guessSrc?: (entry: E, date: string) => string;
	mask?: boolean;
	hero?: (answer: E, stage: Stage) => Hint | null;
	hints?: (answer: E) => HintSource[];
	shown?: (wrong: number) => number;
	reveal?: (answer: E, stage: Stage) => Hint[];
	emoji?: Partial<Record<Outcome | 'unused', string>>;
	imageCache?: ImageCache;
	image?: (answer: E, request: ImageRequest, dev: boolean) => ImageResponse;
}

const PREFETCH_DAYS = 3;

const EMOJI = { miss: '🟥', partial: '🟨', hit: '🟩', unused: '⬛' };

export class GuessPuzzle<E> extends Puzzle<GuessView> {
	readonly def: GuessDef<E>;
	readonly max: number;
	private readonly norm: (value: string) => string;
	private readonly byKey = new Map<string, E>();
	private readonly emoji: typeof EMOJI;

	constructor(game: GameConfig, config: PuzzleConfig, def: GuessDef<E>) {
		super(game, config);
		if (config.kind !== 'guess') throw new Error(`${config.id} is not a guess puzzle`);
		this.def = def;
		this.max = config.max;
		this.norm = def.normalize ?? normalize;
		this.emoji = { ...EMOJI, ...def.emoji };
		for (const entry of def.entries) {
			for (const key of [def.value(entry), ...(def.keys?.(entry) ?? [])]) {
				const k = this.norm(key);
				if (k && !this.byKey.has(k)) this.byKey.set(k, entry);
			}
		}
	}

	find(input: string): E | undefined {
		return this.byKey.get(this.norm(input));
	}

	answer(date: string, override?: string | null): E {
		return (override && this.find(override)) || this.def.answer(date);
	}

	names(): string[] | null {
		if (this.def.choices || this.def.search || this.def.input === 'code') return null;
		return this.def.entries.map((e) => this.def.value(e));
	}

	search(query: string, extra: boolean): Suggestion[] | null {
		return this.def.search?.(query, extra) ?? null;
	}

	findAnswer(name: string): string | null {
		const entry = this.find(name);
		return entry ? this.def.value(entry) : null;
	}

	board(date: string, moves: string[], override?: string | null): Board<GuessView> | null {
		const answer = this.answer(date, override);
		const guesses = this.resolve(date, answer, moves);
		return guesses && this.build(date, answer, guesses, moves);
	}

	move(date: string, moves: string[], input: string, override?: string | null): MoveOutcome | null {
		const board = this.board(date, moves, override);
		if (!board) return null;
		if (board.result) return { board, error: 'finished' };
		const entry = this.def.choices ? null : this.find(input);
		const value = this.def.choices ? input.trim() : entry && this.def.value(entry);
		if (!value || !this.resolve(date, this.answer(date, override), [value])) {
			return { board, error: 'invalid' };
		}
		if (moves.some((m) => this.norm(m) === this.norm(value))) return { board, error: 'duplicate' };
		return { board: this.board(date, [...moves, value], override)!, error: null };
	}

	image(request: ImageRequest, dev: boolean): ImageResponse {
		const answer = this.answer(request.date, request.override);
		const custom = this.def.image?.(answer, request, dev);
		if (custom) return custom;
		const url = this.imageSources(answer).find((i) => i.slot === request.name)?.url;
		return url && this.def.imageCache ? this.def.imageCache.respond(url, dev) : null;
	}

	warm(): void {
		const cache = this.def.imageCache;
		if (!cache) return;
		const start = this.today();
		const urls = Array.from({ length: PREFETCH_DAYS }, (_, i) =>
			this.imageSources(this.answer(addDays(start, i))).flatMap((image) =>
				image.url ? [image.url] : []
			)
		).flat();
		cache.prefetch(urls).catch(() => {});
	}

	private resolve(date: string, answer: E, moves: string[]): E[] | null {
		if (this.def.choices) {
			const choices = this.def.choices(answer, date);
			const picked = moves.map((m) => choices[Number(m)]);
			return moves.every((m) => /^\d+$/.test(m)) && picked.every(Boolean) ? picked : null;
		}
		const entries = moves.map((m) => this.find(m));
		return entries.every((e) => e !== undefined) ? (entries as E[]) : null;
	}

	private build(date: string, answer: E, entries: E[], moves: string[]): Board<GuessView> {
		const { def, max } = this;
		const guesses: Guess[] = [];
		let won = false;
		for (const [i, entry] of entries.entries()) {
			if (guesses.length >= max || won) break;
			const hit = entry === answer;
			const judged = hit ? null : (def.judge?.(entry, answer) ?? { outcome: 'miss', feedback: [] });
			guesses.push({
				value: moves[i],
				label: def.label?.(entry) ?? (def.choices ? null : def.value(entry)),
				...(def.guessSrc ? { src: def.guessSrc(entry, date) } : {}),
				outcome: judged?.outcome ?? 'hit',
				feedback: judged?.feedback ?? []
			});
			won = hit;
		}
		const done = won || guesses.length >= max;
		const wrong = guesses.filter((g) => g.outcome !== 'hit').length;
		const stage: Stage = { date, wrong, done };
		const hints = (def.hints?.(answer) ?? []).map((h) => this.publishHint(h, date));
		const shown = done ? hints.length : Math.min(hints.length, def.shown?.(wrong) ?? 1 + wrong);
		const choices = def.choices
			? def
					.choices(answer, date)
					.map((_, i): Choice => ({ id: String(i), src: this.imagePath(date, `c${i}.svg`) }))
			: null;

		const view: GuessView = {
			kind: 'guess',
			max,
			input: def.choices ? 'choice' : (def.input ?? 'search'),
			guesses,
			hero: def.hero?.(answer, stage) ?? null,
			hints: hints.slice(0, shown),
			hintTotal: hints.length,
			mask: def.mask && !done ? maskName(def.value(answer), wrong, max) : null,
			choices,
			answer: done ? (def.answerLabel?.(answer) ?? def.value(answer)) : null,
			reveal: done ? (def.reveal?.(answer, stage) ?? hints) : null
		};

		const result = done
			? {
					score: guesses.length,
					won,
					label: `${won ? guesses.length : 'X'}/${max}`,
					emoji:
						guesses.map((g) => this.emoji[g.outcome]).join('') +
						this.emoji.unused.repeat(max - guesses.length)
				}
			: null;

		return this.assemble(
			date,
			guesses.map((g) => g.value),
			view,
			result
		);
	}

	private publishHint(hint: HintSource, date: string): Hint {
		if (hint.kind !== 'images') return hint;
		return {
			...hint,
			images: hint.images
				.filter((image) => image.url)
				.map((image) => ({ src: this.imagePath(date, image.slot), alt: image.alt }))
		};
	}

	private imageSources(answer: E): ImageSource[] {
		return (this.def.hints?.(answer) ?? []).flatMap((h) => (h.kind === 'images' ? h.images : []));
	}
}

type FactValue = string | number | null | undefined;

const fact = (label: string, value: FactValue, unit?: string) =>
	unit ? { label, value: value ?? null, unit } : { label, value: value ?? null };

export const hint = {
	fact: (label: string, value: FactValue, unit?: string): HintSource => ({
		kind: 'fact',
		fact: fact(label, value, unit)
	}),

	facts: (...facts: [string, FactValue, string?][]): HintSource => ({
		kind: 'facts',
		facts: facts.map(([label, value, unit]) => fact(label, value, unit))
	}),

	images: (label: string, ...images: ImageSource[]): HintSource => ({
		kind: 'images',
		label,
		variant: 'row',
		images
	}),

	image: (label: string, image: ImageSource): HintSource => ({
		kind: 'images',
		label,
		variant: 'feature',
		images: [image]
	}),

	list: (label: string, items: string[] = []): HintSource => ({ kind: 'list', label, items }),

	custom: (component: string, data: unknown): Hint => ({ kind: 'custom', component, data })
};
