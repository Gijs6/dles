import { describe, expect, it } from 'vitest';
import { defineGame, type PuzzleConfig } from '#lib/config.ts';
import { ChainPuzzle } from './chain.ts';
import { EstimatePuzzle, points } from './estimate.ts';
import { GuessPuzzle } from './guess.ts';
import { OrderPuzzle } from './order.ts';

const guessConfig: PuzzleConfig = {
	key: '',
	id: 'test-guess',
	variant: null,
	kind: 'guess',
	max: 4,
	countdown: '',
	text: { label: '', submit: '', invalid: '', duplicate: '', reveal: '' }
};

const game = defineGame({
	id: 'test',
	name: 'Test',
	domain: 'test.example',
	lang: 'nl',
	description: '',
	epoch: '2026-12-11',
	main: '#123456',
	accent: '#654321',
	legacyStorageKeys: [],
	puzzles: [guessConfig]
});

interface Code {
	id: string;
	main: string;
	index: number;
}

const codes: Code[] = ['1', '2', '35A', '35B', '36'].map((id, index) => ({
	id,
	main: /^\d+/.exec(id)![0],
	index
}));

const guess = new GuessPuzzle(game, guessConfig, {
	entries: codes,
	answer: () => codes[3],
	value: (c) => c.id,
	normalize: (v) => v.replace(/\s+/g, '').toUpperCase(),
	judge: (g, a) => ({
		outcome: g.main === a.main ? 'partial' : 'miss',
		feedback: [{ kind: 'direction', up: a.index > g.index }]
	})
});

describe('guess puzzle', () => {
	it('judges misses, partial hits and the answer', () => {
		const first = guess.move('2026-12-12', [], '1')!;
		expect(first.error).toBeNull();
		const second = guess.move('2026-12-12', first.board.moves, ' 35a ')!;
		const third = guess.move('2026-12-12', second.board.moves, '35B')!;
		expect(third.board.moves).toEqual(['1', '35A', '35B']);
		expect(third.board.result).toMatchObject({
			won: true,
			score: 3,
			label: '3/4',
			emoji: '🟥🟨🟩⬛'
		});
		if (third.board.view.kind !== 'guess') throw new Error('wrong view');
		expect(third.board.view.guesses[0].feedback).toEqual([{ kind: 'direction', up: true }]);
	});

	it('rejects unknown and duplicate guesses', () => {
		expect(guess.move('2026-12-12', [], '99')!.error).toBe('invalid');
		expect(guess.move('2026-12-12', ['1'], '1')!.error).toBe('duplicate');
		expect(guess.board('2026-12-12', ['nope'])).toBeNull();
	});

	it('ends after the last try and rejects further moves', () => {
		const board = guess.board('2026-12-12', ['1', '2', '35A', '36'])!;
		expect(board.result).toMatchObject({ won: false, label: 'X/4' });
		expect(guess.move('2026-12-12', board.moves, '35B')!.error).toBe('finished');
	});
});

describe('chain puzzle', () => {
	const chainConfig: PuzzleConfig = {
		key: '',
		id: 'test-chain',
		variant: null,
		kind: 'chain',
		countdown: '',
		text: { question: () => '', unit: '' }
	};
	const values = Array.from({ length: 60 }, (_, i) => ({ name: `n${i}`, value: 100 + i * 37 }));
	const chain = new ChainPuzzle(game, chainConfig, {
		seed: () => 'seed',
		entries: values,
		name: (e) => e.name,
		value: (e) => e.value
	});

	it('builds the same sequence for the same day', () => {
		const a = chain.sequence('2026-12-12', 10).map((e) => e.name);
		const b = new ChainPuzzle(game, chainConfig, chain.def)
			.sequence('2026-12-12', 10)
			.map((e) => e.name);
		expect(a).toEqual(b);
		expect(new Set(a).size).toBe(a.length);
	});

	it('scores right answers and stops at the first wrong one', () => {
		const seq = chain.sequence('2026-12-12', 4);
		const right = (i: number) => (seq[i + 1].value > seq[i].value ? 'more' : 'less');
		const wrong = (i: number) => (right(i) === 'more' ? 'less' : 'more');
		const board = chain.board('2026-12-12', [right(0), right(1), wrong(2)])!;
		expect(board.result).toMatchObject({ score: 2, won: true });
		expect(chain.board('2026-12-12', [wrong(0), right(1)])).toBeNull();
	});

	it('shows a label instead of the value once a step is known', () => {
		const labelled = new ChainPuzzle(game, chainConfig, { ...chain.def, label: (e) => e.name });
		const view = labelled.board('2026-12-12', [])!.view;
		if (view.kind !== 'chain') throw new Error('wrong view');
		expect(view.steps[0].label).toBe(view.steps[0].name);
		expect(view.steps[1].label).toBeUndefined();
	});
});

describe('order puzzle', () => {
	const orderConfig: PuzzleConfig = {
		key: '',
		id: 'test-order',
		variant: null,
		kind: 'order',
		max: 3,
		countdown: '',
		text: { question: '', submit: '', duplicate: '', reveal: '' }
	};
	const items = ['a', 'b', 'c', 'd'];
	const order = new OrderPuzzle(game, orderConfig, {
		items: () => items,
		title: (e) => e,
		code: (e) => e.toUpperCase()
	});
	const date = '2026-12-12';
	const ids = () => {
		const view = order.board(date, [])!.view;
		if (view.kind !== 'order') throw new Error('wrong view');
		return view.items;
	};
	const solution = () => items.map((item) => ids().find((i) => i.title === item)!.id).join(',');

	it('shows the items shuffled and hides the solution', () => {
		const view = order.board(date, [])!.view;
		if (view.kind !== 'order') throw new Error('wrong view');
		expect(view.items.map((i) => i.title)).not.toEqual(items);
		expect(view.solution).toBeNull();
	});

	it('marks the items in the right place', () => {
		const shown = ids().map((i) => i.id);
		const right = solution().split(',');
		const swapped = [right[1], right[0], right[2], right[3]].join(',');
		const first = order.move(date, [], swapped)!;
		expect(first.error).toBeNull();
		const view = first.board.view;
		if (view.kind !== 'order') throw new Error('wrong view');
		expect(view.attempts[0].correct).toEqual([false, false, true, true]);
		expect(shown).toHaveLength(4);
		const second = order.move(date, first.board.moves, solution())!;
		expect(second.board.result).toMatchObject({ won: true, label: '2/3', emoji: '🟥🟩⬛' });
		const done = second.board.view;
		if (done.kind !== 'order') throw new Error('wrong view');
		expect(done.solution?.map((s) => s.code)).toEqual(['A', 'B', 'C', 'D']);
	});

	it('rejects broken, repeated and extra attempts', () => {
		expect(order.move(date, [], '0,1,2')!.error).toBe('invalid');
		expect(order.move(date, [], '0,0,1,2')!.error).toBe('invalid');
		expect(order.move(date, ['0,1,2,3'], '0,1,2,3')!.error).toBe('duplicate');
		expect(order.board(date, [solution(), '0,1,2,3'])).toBeNull();
		const right = solution().split(',');
		const wrong = [1, 2, 3].map((k) => [...right.slice(k), ...right.slice(0, k)].join(','));
		expect(order.board(date, wrong)?.result).toMatchObject({ won: false, label: 'X/3' });
	});
});

describe('estimate puzzle', () => {
	const estimateConfig: PuzzleConfig = {
		key: '',
		id: 'test-estimate',
		variant: null,
		kind: 'estimate',
		rounds: 2,
		countdown: '',
		text: { question: '' }
	};
	const estimate = new EstimatePuzzle(game, estimateConfig, {
		rounds: () => [
			{ from: 'A', to: 'B', km: 30, trip: { minutes: 40, legs: [] } },
			{ from: 'C', to: 'D', km: 90, trip: { minutes: 100, legs: [] } }
		]
	});

	it('gives points by how many times too high or too low', () => {
		expect(points(40, 40)).toBe(100);
		expect(points(42, 40)).toBe(100);
		expect(points(50, 40)).toBe(68);
		expect(points(32, 40)).toBe(68);
		expect(points(20, 40)).toBe(0);
		expect(points(80, 40)).toBe(0);
		expect(points(500, 40)).toBe(0);
	});

	it('hides trips that are not played yet', () => {
		const rounds = estimate.board('2026-12-12', [])!.view;
		if (rounds.kind !== 'estimate') throw new Error('wrong view');
		expect(rounds.rounds[0]).toMatchObject({ from: 'A', to: 'B', km: 30 });
		expect(rounds.rounds[1]).toMatchObject({ from: null, to: null, km: null });
	});

	it('plays every round and totals the score', () => {
		const one = estimate.move('2026-12-12', [], '40')!;
		const two = estimate.move('2026-12-12', one.board.moves, '75')!;
		expect(two.board.result).toMatchObject({ score: 158, label: '158/200', emoji: '🟩🟧' });
		expect(estimate.move('2026-12-12', [], '0')!.error).toBe('invalid');
		expect(estimate.move('2026-12-12', [], 'abc')!.error).toBe('invalid');
	});
});
