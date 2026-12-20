import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import opentype from 'opentype.js';
import {
	EASY_BLOCKS,
	EXCLUDED_CATEGORIES,
	EXCLUDED_NAMES,
	MEDIUM_BLOCKS
} from '#games/unicodle/pools.ts';

const UCD = '17.0.0';
const SECURITY = '16.0.0';
const CLDR = 'release-48';
const NOTO = 'noto-monthly-release-2026.12.01';
const GOOGLE_FONTS = 'ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9';
const UNIFONT = '17.0.05';

const CACHE = '.cache/unicodle';
const OUT = 'src/data/unicodle';
const EM = 1000;
const SHARD_BITS = 12;

const ALIAS_TYPES = new Set(['correction', 'alternate', 'control', 'figment']);
const FIRST_FONTS = [
	'NotoSans',
	'NotoSansSymbols',
	'NotoSansSymbols2',
	'NotoSansMath',
	'NotoMusic'
];
const SKIP_FAMILY =
	/(Mono|Display|UI|Test|Looped|Unjoined|Eastern|Western|^NotoSerif$|Fangsong|Rashi|Kufi|Nastaliq)/;

async function download(url: string, name: string): Promise<string> {
	const file = join(CACHE, name);
	if (!existsSync(file)) {
		const response = await fetch(url, { headers: { 'user-agent': 'dles-data-script' } });
		if (!response.ok) throw new Error(`${url}: ${response.status}`);
		writeFileSync(file, Buffer.from(await response.arrayBuffer()));
		process.stdout.write(`downloaded ${name}\n`);
	}
	return file;
}

const text = async (url: string, name: string) => readFileSync(await download(url, name), 'utf8');

function lines(source: string): string[][] {
	return source
		.split('\n')
		.map((l) => l.replace(/#.*/, '').trim())
		.filter(Boolean)
		.map((l) => l.split(';').map((f) => f.trim()));
}

function ranges(source: string): [number, number, string][] {
	return lines(source).map(([range, value]) => {
		const [a, b] = range.split('..').map((h) => parseInt(h, 16));
		return [a, b ?? a, value];
	});
}

function lookup(table: [number, number, string][], cp: number): string | null {
	for (const [a, b, value] of table) if (cp >= a && cp <= b) return value;
	return null;
}

function compact(commands: opentype.PathCommand[], scale: number): string {
	let out = '';
	let x = 0;
	let y = 0;
	const r = (v: number) => Math.round(v * scale);
	const num = (values: number[]) =>
		values
			.map((v, i) => (i && v >= 0 ? ' ' : '') + v)
			.join('')
			.replace(/ -/g, '-');
	for (const c of commands) {
		if (c.type === 'Z') {
			out += 'z';
			continue;
		}
		const ex = r(c.x);
		const ey = r(c.y);
		if (c.type === 'M') out += 'M' + num([ex, ey]);
		else if (c.type === 'L') out += 'l' + num([ex - x, ey - y]);
		else if (c.type === 'Q') out += 'q' + num([r(c.x1) - x, r(c.y1) - y, ex - x, ey - y]);
		else if (c.type === 'C') {
			out += 'c' + num([r(c.x1) - x, r(c.y1) - y, r(c.x2) - x, r(c.y2) - y, ex - x, ey - y]);
		}
		x = ex;
		y = ey;
	}
	return out;
}

mkdirSync(CACHE, { recursive: true });

const base = `https://www.unicode.org/Public/${UCD}/ucd`;
const unicodeData = lines(await text(`${base}/UnicodeData.txt`, 'UnicodeData.txt'));
const blocks = ranges(await text(`${base}/Blocks.txt`, 'Blocks.txt'));
const ages = ranges(await text(`${base}/DerivedAge.txt`, 'DerivedAge.txt'));
const emoji = ranges(await text(`${base}/emoji/emoji-data.txt`, 'emoji-data.txt'));
const aliases = lines(await text(`${base}/NameAliases.txt`, 'NameAliases.txt'));
const confusables = lines(
	await text(
		`https://www.unicode.org/Public/security/${SECURITY}/confusables.txt`,
		'confusables.txt'
	)
);
const cldr = [
	await text(
		`https://raw.githubusercontent.com/unicode-org/cldr/${CLDR}/common/annotations/en.xml`,
		'cldr-en.xml'
	),
	await text(
		`https://raw.githubusercontent.com/unicode-org/cldr/${CLDR}/common/annotationsDerived/en.xml`,
		'cldr-derived-en.xml'
	)
].join('\n');

const presentation = new Set<number>();
for (const [a, b, prop] of emoji) {
	if (prop === 'Emoji_Presentation') for (let cp = a; cp <= b; cp++) presentation.add(cp);
}

const aliasMap = new Map<number, string[]>();
for (const [hex, alias, type] of aliases) {
	if (!ALIAS_TYPES.has(type)) continue;
	const cp = parseInt(hex, 16);
	aliasMap.set(cp, [...(aliasMap.get(cp) ?? []), alias]);
}

const cldrNames = new Map<number, string>();
for (const match of cldr.matchAll(/<annotation cp="([^"]+)" type="tts">([^<]+)<\/annotation>/g)) {
	const chars = [
		...match[1]
			.replace(/&amp;/g, '&')
			.replace(/&lt;/g, '<')
			.replace(/&gt;/g, '>')
			.replace(/&quot;/g, '"')
			.replace(/&apos;/g, "'")
	];
	if (chars.length === 1) cldrNames.set(chars[0].codePointAt(0)!, match[2].trim());
}

const skeletons = new Map<number, string>();
for (const [source, target] of confusables) {
	const cps = source.split(' ').map((h) => parseInt(h, 16));
	if (cps.length === 1)
		skeletons.set(
			cps[0],
			target
				.split(' ')
				.map((h) => parseInt(h, 16).toString(16))
				.join('-')
		);
}

const listing = (await (
	await fetch(
		`https://api.github.com/repos/notofonts/notofonts.github.io/contents/fonts?ref=${NOTO}`,
		{
			headers: { 'user-agent': 'dles-data-script' }
		}
	)
).json()) as { name: string }[];
const families = listing
	.map((f) => f.name)
	.filter((n) => n.startsWith('Noto') && !SKIP_FAMILY.test(n));
const sans = families.filter((n) => n.startsWith('NotoSans') && !FIRST_FONTS.includes(n)).sort();
const rest = families.filter((n) => !n.startsWith('NotoSans') && !FIRST_FONTS.includes(n)).sort();

const fonts: { name: string; font: opentype.Font }[] = [];
async function addFont(name: string, url: string) {
	try {
		const file = await download(url, `${name}.font`);
		fonts.push({ name, font: opentype.parse(readFileSync(file).buffer) });
	} catch (err) {
		console.warn(`skipped ${name}: ${err instanceof Error ? err.message : err}`);
	}
}

const noto = (family: string) =>
	`https://raw.githubusercontent.com/notofonts/notofonts.github.io/${NOTO}/fonts/${family}/hinted/ttf/${family}-Regular.ttf`;

const emojiFont = {
	name: 'NotoEmoji',
	url: `https://raw.githubusercontent.com/google/fonts/${GOOGLE_FONTS}/ofl/notoemoji/NotoEmoji%5Bwght%5D.ttf`
};
for (const family of [...FIRST_FONTS, ...sans, ...rest]) await addFont(family, noto(family));
await addFont(emojiFont.name, emojiFont.url);
for (const name of ['unifont', 'unifont_upper']) {
	await addFont(
		name,
		`https://unifoundry.com/pub/unifont/unifont-${UNIFONT}/font-builds/${name}-${UNIFONT}.otf`
	);
}
const emojiIndex = fonts.findIndex((f) => f.name === 'NotoEmoji');
console.log(`${fonts.length} fonts`);

function render(cp: number): { font: number; box: number[]; path: string } | null {
	const order =
		presentation.has(cp) && emojiIndex >= 0 ? [emojiIndex, ...fonts.keys()] : [...fonts.keys()];
	for (const i of order) {
		const { font } = fonts[i];
		const index = font.charToGlyphIndex(String.fromCodePoint(cp));
		if (!index) continue;
		const glyph = font.glyphs.get(index);
		const scale = EM / font.unitsPerEm;
		const path = glyph.getPath(0, 0, font.unitsPerEm);
		if (!path.commands.length) continue;
		const bbox = path.getBoundingBox();
		if (bbox.x2 - bbox.x1 <= 0 && bbox.y2 - bbox.y1 <= 0) continue;
		const advance = (glyph.advanceWidth ?? font.unitsPerEm) * scale;
		let x1 = Math.min(advance / 2 - 520, bbox.x1 * scale - 40);
		let x2 = Math.max(advance / 2 + 520, bbox.x2 * scale + 40);
		let y1 = Math.min(-860, bbox.y1 * scale - 40);
		let y2 = Math.max(180, bbox.y2 * scale + 40);
		const cx = (x1 + x2) / 2;
		const cy = (y1 + y2) / 2;
		const side = Math.max(x2 - x1, y2 - y1);
		x1 = cx - side / 2;
		y1 = cy - side / 2;
		return {
			font: i,
			box: [Math.round(x1), Math.round(y1), Math.round(side)],
			path: compact(path.commands, scale)
		};
	}
	return null;
}

interface Char {
	cp: number;
	name: string;
	block: string;
	category: string;
	age: string;
}

const chars: Char[] = [];
for (const [hex, name, category] of unicodeData) {
	if (name.startsWith('<') || EXCLUDED_CATEGORIES.has(category) || EXCLUDED_NAMES.test(name))
		continue;
	const cp = parseInt(hex, 16);
	const block = lookup(blocks, cp);
	if (!block || /Private Use|Surrogates|Variation Selectors|Tags/.test(block)) continue;
	chars.push({ cp, name, block, category, age: lookup(ages, cp) ?? '' });
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, 'glyphs'), { recursive: true });

const blockNames: string[] = [];
const blockIndex = new Map<string, number>();
const entries: unknown[][] = [];
const shards = new Map<number, Record<string, unknown[]>>();
const fontUse = new Map<string, number>();

for (const [i, c] of chars.entries()) {
	if (i % 2000 === 0) process.stdout.write(`\r${i}/${chars.length}`);
	const glyph = render(c.cp);
	if (!glyph) continue;
	if (!blockIndex.has(c.block)) {
		blockIndex.set(c.block, blockNames.length);
		blockNames.push(c.block);
	}
	const level = EASY_BLOCKS.includes(c.block) ? 0 : MEDIUM_BLOCKS.includes(c.block) ? 1 : 2;
	entries.push([
		c.cp,
		c.name,
		blockIndex.get(c.block),
		c.category,
		c.age,
		level,
		cldrNames.get(c.cp) ?? null,
		aliasMap.get(c.cp) ?? null,
		skeletons.get(c.cp) ?? null
	]);
	const shard = c.cp >> SHARD_BITS;
	if (!shards.has(shard)) shards.set(shard, {});
	shards.get(shard)![c.cp.toString(16)] = [...glyph.box, glyph.path];
	const fontName = fonts[glyph.font].name;
	fontUse.set(fontName, (fontUse.get(fontName) ?? 0) + 1);
}

writeFileSync(
	join(OUT, 'chars.json'),
	JSON.stringify({
		source: { ucd: UCD, security: SECURITY, cldr: CLDR, noto: NOTO, unifont: UNIFONT },
		fields: ['cp', 'name', 'block', 'category', 'age', 'level', 'cldr', 'aliases', 'skeleton'],
		blocks: blockNames,
		chars: entries
	})
);
for (const [shard, glyphs] of shards) {
	writeFileSync(join(OUT, 'glyphs', `${shard.toString(16)}.json`), JSON.stringify(glyphs));
}

const levels = [0, 1, 2].map((l) => entries.filter((e) => (e[5] as number) <= l).length);
console.log(
	`\n${entries.length} characters with a glyph (easy ${levels[0]}, medium ${levels[1]}, hard ${levels[2]})`
);
console.log(`dropped ${chars.length - entries.length} without a glyph`);
console.log(
	[...fontUse.entries()]
		.sort((a, b) => b[1] - a[1])
		.slice(0, 15)
		.map(([n, c]) => `${n} ${c}`)
		.join(', ')
);
