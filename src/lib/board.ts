export interface Fact {
	label: string;
	value: string | number | null;
	unit?: string;
}

export interface HintImage {
	src: string;
	alt: string;
}

export type Hint =
	| { kind: 'images'; label: string; variant: 'row' | 'feature'; images: HintImage[] }
	| { kind: 'fact'; fact: Fact }
	| { kind: 'facts'; facts: Fact[] }
	| { kind: 'list'; label: string; items: string[] }
	| { kind: 'custom'; component: string; data: unknown };

export type Feedback =
	| { kind: 'value'; label: string; value: string }
	| { kind: 'match'; label: string; match: boolean }
	| { kind: 'direction'; up: boolean };

export type Outcome = 'miss' | 'partial' | 'hit';

export interface Guess {
	value: string;
	label: string | null;
	src?: string;
	outcome: Outcome;
	feedback: Feedback[];
}

export interface Choice {
	id: string;
	src: string;
}

export type MaskToken =
	{ type: 'letter'; char: string | null } | { type: 'space' } | { type: 'mark'; char: string };

export interface GuessView {
	kind: 'guess';
	max: number;
	input: 'search' | 'code' | 'choice';
	guesses: Guess[];
	hero: Hint | null;
	hints: Hint[];
	hintTotal: number;
	mask: MaskToken[] | null;
	choices: Choice[] | null;
	answer: string | null;
	reveal: Hint[] | null;
}

export interface ChainStep {
	name: string;
	value: number | null;
	label?: string;
	src?: string;
	answer: 'more' | 'less' | null;
	correct: boolean | null;
}

export interface ChainView {
	kind: 'chain';
	steps: ChainStep[];
}

export interface Leg {
	train: string;
	from: string;
	departure: string;
	departureTrack: string | null;
	to: string;
	arrival: string;
	arrivalTrack: string | null;
}

export interface Round {
	from: string | null;
	to: string | null;
	km: number | null;
	guess: number | null;
	actual: number | null;
	points: number | null;
	legs: Leg[] | null;
}

export interface EstimateView {
	kind: 'estimate';
	rounds: Round[];
}

export interface OrderCard {
	title: string;
	src?: string;
}

export interface OrderItem extends OrderCard {
	id: string;
}

export interface OrderAnswer extends OrderCard {
	code: string;
}

export interface OrderAttempt {
	order: string[];
	correct: boolean[];
}

export interface OrderView {
	kind: 'order';
	max: number;
	items: OrderItem[];
	attempts: OrderAttempt[];
	solution: OrderAnswer[] | null;
}

export type View = GuessView | ChainView | EstimateView | OrderView;

export interface Result {
	score: number;
	won: boolean;
	label: string;
	emoji: string;
}

export interface Board<V extends View = View> {
	puzzle: string;
	date: string;
	number: number;
	moves: string[];
	result: Result | null;
	view: V;
}

export interface Suggestion {
	value: string;
	extra?: string | null;
}

export type MoveError = 'invalid' | 'duplicate' | 'finished';

export interface MoveOutcome {
	board: Board;
	error: MoveError | null;
}

export interface Day {
	date: string;
	today: string;
	number: number;
	isToday: boolean;
	prev: string | null;
	next: string | null;
	initial: Board;
}
