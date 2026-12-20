import { error, json, redirect, type Cookies, type RequestEvent } from '@sveltejs/kit';
import { dev } from '$app/env';
import type { Day, MoveError } from '#lib/board.ts';
import type { GameConfig } from '#lib/config.ts';
import { STRINGS } from '#lib/i18n.ts';
import { findGame, findGameByHost } from '#games/config.ts';
import { PUZZLES } from '#games/server.ts';
import { Unavailable, type Puzzle } from './puzzles/puzzle.ts';

export interface GameLayout {
	id: string;
	base: string;
	names: Record<string, string[]>;
}

export type GamePage =
	| { page: 'overview'; today: string; numbers: Record<string, number> }
	| { page: 'day'; puzzle: string; day: Day }
	| { page: 'archive'; puzzle: string; today: string }
	| { page: 'unavailable'; puzzle: string };

const MOVE_STATUS: Record<MoveError, number> = { invalid: 422, duplicate: 409, finished: 409 };
const NO_STORE = { 'cache-control': 'no-store' };

const text = (status: number, body: string) => new Response(body, { status, headers: NO_STORE });

const isStrings = (value: unknown): value is string[] =>
	Array.isArray(value) && value.every((v) => typeof v === 'string');

const segments = (path: string | undefined) => (path ?? '').split('/').filter(Boolean);

const overrideCookie = (puzzle: Puzzle) => `dle-dev-${puzzle.id}`;

function gameOf(event: RequestEvent): GameConfig {
	const game = findGame(event.params.game ?? '');
	if (!game) error(404, 'Not Found');
	return game;
}

function puzzleOf(game: string, key: string): Puzzle | undefined {
	return PUZZLES[game]?.find((p) => p.key === key);
}

function route(game: GameConfig, parts: string[]): { puzzle: Puzzle; rest: string[] } | null {
	for (const config of game.puzzles) {
		const prefix = config.key ? config.key.split('/') : [];
		if (!prefix.every((part, i) => parts[i] === part)) continue;
		const puzzle = puzzleOf(game.id, config.key);
		return puzzle ? { puzzle, rest: parts.slice(prefix.length) } : null;
	}
	return null;
}

function override(puzzle: Puzzle, date: string, cookies: Cookies): string | null {
	return dev && date === puzzle.today() ? (cookies.get(overrideCookie(puzzle)) ?? null) : null;
}

function baseOf(event: RequestEvent, game: GameConfig): string {
	return findGameByHost(event.url.host)?.id === game.id ? '' : `/${game.id}`;
}

function rootOf(base: string, puzzle: Puzzle): string {
	return `${base}${puzzle.key ? `/${puzzle.key}` : ''}` || '/';
}

export function loadLayout(event: RequestEvent): GameLayout {
	const game = gameOf(event);
	const names: Record<string, string[]> = {};
	for (const puzzle of PUZZLES[game.id] ?? []) {
		const list = puzzle.names();
		if (list) names[puzzle.key] = list;
	}
	return { id: game.id, base: baseOf(event, game), names };
}

export function loadPage(event: RequestEvent): GamePage {
	const game = gameOf(event);
	const t = STRINGS[game.lang];
	const parts = segments(event.params.path);
	event.setHeaders({ 'cache-control': 'private, no-cache' });

	const puzzles = PUZZLES[game.id] ?? [];
	if (puzzles.length > 1 && parts.length === 0) {
		const today = puzzles[0].today();
		return {
			page: 'overview',
			today,
			numbers: Object.fromEntries(puzzles.map((p) => [p.key, p.number(today)]))
		};
	}

	const found = route(game, parts);
	if (!found) error(404, 'Not Found');
	const { puzzle } = found;
	const [word, date, ...extra] = found.rest;

	if (!word) return dayPage(puzzle, puzzle.today(), event.cookies);
	if (word === t.path.archive && !date) {
		return { page: 'archive', puzzle: puzzle.key, today: puzzle.today() };
	}
	if (word === t.path.day && date && !extra.length) {
		if (!puzzle.isPlayable(date) || date === puzzle.today()) {
			redirect(307, rootOf(baseOf(event, game), puzzle));
		}
		return dayPage(puzzle, date, event.cookies);
	}
	error(404, 'Not Found');
}

function dayPage(puzzle: Puzzle, date: string, cookies: Cookies): GamePage {
	try {
		return {
			page: 'day',
			puzzle: puzzle.key,
			day: puzzle.day(date, override(puzzle, date, cookies))
		};
	} catch (err) {
		if (err instanceof Unavailable) return { page: 'unavailable', puzzle: puzzle.key };
		throw err;
	}
}

export async function handleApi(event: RequestEvent): Promise<Response> {
	const { action } = event.params;
	const method = event.request.method;
	try {
		if (method === 'GET' && action === 'search') return search(event);
		if (method !== 'POST') return text(405, 'Method Not Allowed');
		if (action === 'board') return await board(event);
		if (action === 'move') return await move(event);
		if (action === 'dev-answer' && dev) return await devAnswer(event);
	} catch (err) {
		if (err instanceof Unavailable) return text(503, 'Unavailable');
		throw err;
	}
	return text(404, 'Not Found');
}

async function readBody(event: RequestEvent) {
	const body = (await event.request.json().catch(() => null)) ?? {};
	const puzzle =
		typeof body.puzzle === 'string' ? puzzleOf(event.params.game ?? '', body.puzzle) : undefined;
	return { body, puzzle };
}

async function readPlay(event: RequestEvent) {
	const { body, puzzle } = await readBody(event);
	const { date, moves, input } = body;
	if (!puzzle || typeof date !== 'string' || !isStrings(moves)) return null;
	return { puzzle, date, moves, input: input as unknown };
}

async function board(event: RequestEvent): Promise<Response> {
	const play = await readPlay(event);
	if (!play) return text(400, 'Invalid request');
	const { puzzle, date, moves } = play;
	if (!puzzle.isPlayable(date)) return text(404, 'Not Found');
	const board = puzzle.board(date, moves, override(puzzle, date, event.cookies));
	return board ? json(board, { headers: NO_STORE }) : text(400, 'Unknown moves');
}

async function move(event: RequestEvent): Promise<Response> {
	const play = await readPlay(event);
	if (!play || typeof play.input !== 'string') return text(400, 'Invalid request');
	const { puzzle, date, moves, input } = play;
	if (!puzzle.isPlayable(date)) return text(404, 'Not Found');
	const outcome = puzzle.move(date, moves, input, override(puzzle, date, event.cookies));
	if (!outcome) return text(400, 'Unknown moves');
	return json(outcome, {
		status: outcome.error ? MOVE_STATUS[outcome.error] : 200,
		headers: NO_STORE
	});
}

function search(event: RequestEvent): Response {
	const params = event.url.searchParams;
	const puzzle = puzzleOf(event.params.game ?? '', params.get('puzzle') ?? '');
	const results = puzzle?.search(params.get('q') ?? '', params.get('extra') === '1');
	if (!results) return text(404, 'Not Found');
	return json(results, { headers: { 'cache-control': 'public, max-age=3600' } });
}

async function devAnswer(event: RequestEvent): Promise<Response> {
	const { body, puzzle } = await readBody(event);
	if (!puzzle) return text(400, 'Invalid request');
	const answer = typeof body.answer === 'string' ? puzzle.findAnswer(body.answer) : null;
	const cookie = overrideCookie(puzzle);
	if (answer) event.cookies.set(cookie, answer, { path: '/', httpOnly: true });
	else event.cookies.delete(cookie, { path: '/' });
	return json({ answer });
}

export async function handleImage(event: RequestEvent): Promise<Response> {
	const found = route(gameOf(event), segments(event.params.path));
	const [date, name, ...extra] = found?.rest ?? [];
	if (!found || !date || !name || extra.length || !found.puzzle.isPlayable(date)) {
		return text(404, 'Not Found');
	}
	const { puzzle } = found;
	const response = await puzzle.image(
		{
			date,
			name,
			token: event.url.searchParams.get('t'),
			override: override(puzzle, date, event.cookies)
		},
		dev
	);
	return response ?? text(404, 'Not Found');
}
