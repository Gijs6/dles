import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export interface Char {
	cp: number;
	name: string;
	block: string;
	category: string;
	age: string;
	level: number;
	cldr: string | null;
	aliases: string[] | null;
	skeleton: string | null;
}

const SOURCE_DIR = join(process.cwd(), 'src/data/unicodle');
const SHARD_BITS = 12;

let all: Char[] | null = null;
const shards = new Map<number, Record<string, [number, number, number, string]>>();

function sourceDir(): string {
	const built = join(process.cwd(), 'data/unicodle');
	return existsSync(built) ? built : SOURCE_DIR;
}

export function chars(): Char[] {
	if (all) return all;
	const data = JSON.parse(readFileSync(join(sourceDir(), 'chars.json'), 'utf8')) as {
		blocks: string[];
		chars: [
			number,
			string,
			number,
			string,
			string,
			number,
			string | null,
			string[] | null,
			string | null
		][];
	};
	all = data.chars.map(([cp, name, block, category, age, level, cldr, aliases, skeleton]) => ({
		cp,
		name,
		block: data.blocks[block],
		category,
		age,
		level,
		cldr,
		aliases,
		skeleton
	}));
	return all;
}

export function glyph(cp: number): string | null {
	const shard = cp >> SHARD_BITS;
	if (!shards.has(shard)) {
		const file = join(sourceDir(), 'glyphs', `${shard.toString(16)}.json`);
		shards.set(shard, existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {});
	}
	const entry = shards.get(shard)![cp.toString(16)];
	if (!entry) return null;
	const [x, y, side, path] = entry;
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${side} ${side}"><path d="${path}"/></svg>`;
}

export const hex = (cp: number) => `U+${cp.toString(16).toUpperCase().padStart(4, '0')}`;

export function utf8(cp: number): string {
	return [...Buffer.from(String.fromCodePoint(cp), 'utf8')]
		.map((b) => b.toString(16).toUpperCase().padStart(2, '0'))
		.join(' ');
}

export const CATEGORIES: Record<string, string> = {
	Lu: 'Uppercase Letter',
	Ll: 'Lowercase Letter',
	Lt: 'Titlecase Letter',
	Lm: 'Modifier Letter',
	Lo: 'Other Letter',
	Mc: 'Spacing Mark',
	Nd: 'Decimal Number',
	Nl: 'Letter Number',
	No: 'Other Number',
	Pc: 'Connector Punctuation',
	Pd: 'Dash Punctuation',
	Ps: 'Open Punctuation',
	Pe: 'Close Punctuation',
	Pi: 'Initial Punctuation',
	Pf: 'Final Punctuation',
	Po: 'Other Punctuation',
	Sm: 'Math Symbol',
	Sc: 'Currency Symbol',
	Sk: 'Modifier Symbol',
	So: 'Other Symbol'
};
