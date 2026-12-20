import type { Board, MoveOutcome, Suggestion } from '#lib/board.ts';

async function post<T>(url: string, body: unknown, accept: number[] = []): Promise<T> {
	const response = await fetch(url, {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify(body)
	});
	if (!response.ok && !accept.includes(response.status)) {
		throw new Error(`${url} failed with ${response.status}`);
	}
	return response.json();
}

export function fetchBoard(
	base: string,
	puzzle: string,
	date: string,
	moves: string[]
): Promise<Board> {
	return post(`${base}/api/board`, { puzzle, date, moves });
}

export function fetchMove(base: string, board: Board, input: string): Promise<MoveOutcome> {
	const { puzzle, date, moves } = board;
	return post(`${base}/api/move`, { puzzle, date, moves, input }, [409, 422]);
}

export async function fetchSuggestions(
	base: string,
	puzzle: string,
	query: string,
	extra: boolean
): Promise<Suggestion[]> {
	const params = new URLSearchParams({ puzzle, q: query, extra: extra ? '1' : '0' });
	const response = await fetch(`${base}/api/search?${params}`);
	return response.ok ? response.json() : [];
}

export async function fetchDevAnswer(
	base: string,
	puzzle: string,
	answer: string | null
): Promise<string | null> {
	const result = await post<{ answer: string | null }>(`${base}/api/dev-answer`, {
		puzzle,
		answer
	});
	return result.answer;
}
