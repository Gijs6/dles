import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { BINAS_DIR } from '$app/env/private';
import book from '#data/binasdle/book.json' with { type: 'json' };

export interface Table {
	id: string;
	page: number;
	title: string;
	subject?: string;
	path: string[];
	full: string;
	parent?: string;
	index: number;
	main: string;
}

export interface Tiles {
	width: number;
	height: number;
	cols: number;
	rows: number;
	ink: number[];
}

type Raw = Omit<Table, 'index' | 'main' | 'path' | 'full'>;

const raw = book.tables as Raw[];
const byId = new Map(raw.map((t) => [t.id, t]));

function subject(t: Raw): string | undefined {
	const parent = t.parent ? byId.get(t.parent) : undefined;
	return t.subject ?? (parent && subject(parent));
}

function parents(t: Raw): string[] {
	const parent = t.parent ? byId.get(t.parent) : undefined;
	return parent ? [...parents(parent), parent.title] : [];
}

export const tables: Table[] = raw.map((t, index) => {
	const path = parents(t);
	return {
		...t,
		subject: subject(t),
		index,
		main: /^\d+/.exec(t.id)![0],
		path,
		full: path.length ? `${path.join(', ')}: ${t.title}` : t.title
	};
});

let manifest: Record<string, Tiles> | null = null;

export function binasDir(...parts: string[]): string {
	return join(BINAS_DIR || '.binas', ...parts);
}

export function tiles(): Record<string, Tiles> {
	if (!manifest) {
		const file = binasDir('manifest.json');
		if (!existsSync(file)) return {};
		manifest = JSON.parse(readFileSync(file, 'utf8')) as Record<string, Tiles>;
	}
	return manifest;
}

export function pool(): Table[] {
	const cut = tiles();
	return tables.filter((t) => t.id in cut);
}
