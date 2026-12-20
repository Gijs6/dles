import { existsSync, readFileSync, writeFileSync } from 'node:fs';

export interface Crop {
	page: number;
	top: number;
	bottom: number;
	left: number;
	right: number;
	rotate?: 0 | 90 | 180 | 270;
}

export const BOOK = 'src/data/binasdle/book.json';
export const CROPS = 'src/data/binasdle/crops.json';
export const CACHE = '.cache/binas';
export const PAGES = `${CACHE}/pages`;
export const PROPOSALS = `${CACHE}/proposals.json`;
export const REJECTED = `${CACHE}/rejected.json`;

export function pagePath(page: number): string {
	return `${PAGES}/p-${String(page - 1).padStart(3, '0')}.jpg`;
}

export function readJson<T>(file: string, fallback: T): T {
	return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as T) : fallback;
}

export function writeJson(file: string, value: unknown) {
	writeFileSync(file, `${JSON.stringify(value, null, '\t')}\n`);
}
