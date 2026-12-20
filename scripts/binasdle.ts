import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import {
	BOOK,
	CROPS,
	PAGES,
	PROPOSALS,
	pagePath,
	readJson,
	writeJson,
	type Crop
} from '#games/binasdle/crops.ts';

interface Table {
	id: string;
	page: number;
	offset?: number;
	title: string;
	parent?: string;
}

const PDF = 'binas.pdf';
const OUT = process.env.BINAS_DIR || '.binas';

const TILE_TARGET = 150;
const MIN_HEIGHT = 0.04;

const book = readJson<{ tables: Table[] }>(BOOK, { tables: [] });

function extract() {
	if (!existsSync(PDF)) throw new Error(`${PDF} is missing: copy it into the repo root`);
	if (existsSync(PAGES) && readdirSync(PAGES).length > 300) return;
	rmSync(PAGES, { recursive: true, force: true });
	mkdirSync(PAGES, { recursive: true });
	execFileSync('pdfimages', ['-j', PDF, join(PAGES, 'p')]);
}

async function pixels(page: number) {
	const { data, info } = await sharp(pagePath(page))
		.removeAlpha()
		.raw()
		.toBuffer({ resolveWithObject: true });
	return { data, width: info.width, height: info.height };
}

type Page = Awaited<ReturnType<typeof pixels>>;

function rowStats(img: Page, y: number, x0 = 0, x1 = img.width) {
	let ink = 0;
	let colour = 0;
	for (let x = x0; x < x1; x++) {
		const i = (y * img.width + x) * 3;
		const r = img.data[i];
		const g = img.data[i + 1];
		const b = img.data[i + 2];
		const max = Math.max(r, g, b);
		const min = Math.min(r, g, b);
		if (max - min > 45) colour++;
		else if (max - min < 40 && max < 140) ink++;
	}
	const n = x1 - x0;
	return { ink: ink / n, colour: colour / n };
}

function propose(img: Page, start: number, end: number): Omit<Crop, 'page'> | null {
	const y0 = Math.round(start * img.height);
	const y1 = Math.round(end * img.height);
	const edge = Math.round(img.width * 0.9);
	const isHeader = (row: number) => rowStats(img, row, edge, img.width - 4).colour > 0.015;
	const isBlank = (row: number) => {
		const { ink, colour } = rowStats(img, row);
		return ink + colour < 0.002;
	};
	let y = y0;
	while (y < y1 && (isHeader(y) || isBlank(y))) y++;
	let bottom = y1 - 1;
	while (bottom > y) {
		const { ink, colour } = rowStats(img, bottom);
		if (ink >= 0.002 || colour >= 0.004) break;
		bottom--;
	}
	if ((bottom - y) / img.height < MIN_HEIGHT) return null;
	let left = img.width;
	let right = 0;
	for (let yy = y; yy <= bottom; yy += 2) {
		if (isHeader(yy)) continue;
		for (let x = 0; x < img.width; x++) {
			const i = (yy * img.width + x) * 3;
			if (Math.max(img.data[i], img.data[i + 1], img.data[i + 2]) < 200) {
				if (x < left) left = x;
				if (x > right) right = x;
			}
		}
	}
	if (right <= left) return null;
	const pad = 14;
	const clamp = (v: number, max: number) => Math.min(max, Math.max(0, v));
	return {
		top: clamp(y - pad, img.height) / img.height,
		bottom: clamp(bottom + pad, img.height) / img.height,
		left: clamp(left - pad, img.width) / img.width,
		right: clamp(right + pad, img.width) / img.width
	};
}

const round = (v: number) => Math.round(v * 10000) / 10000;

async function proposeAll() {
	extract();
	const parents = new Set(book.tables.map((t) => t.parent).filter(Boolean));
	const leaves = book.tables.filter((t) => !parents.has(t.id));
	const proposals: Record<string, Crop | null> = {};
	const cache = new Map<number, Page>();
	for (const [i, table] of leaves.entries()) {
		process.stdout.write(`\r${i + 1}/${leaves.length}`);
		if (!cache.has(table.page)) {
			cache.clear();
			cache.set(table.page, await pixels(table.page));
		}
		const img = cache.get(table.page)!;
		const start = table.offset ?? 0;
		const next = book.tables
			.filter((t) => t.page === table.page && (t.offset ?? 0) > start)
			.map((t) => t.offset ?? 0)
			.sort((a, b) => a - b)[0];
		const crop = propose(img, start, next ?? 1);
		proposals[table.id] = crop
			? {
					page: table.page,
					top: round(crop.top),
					bottom: round(crop.bottom),
					left: round(crop.left),
					right: round(crop.right)
				}
			: null;
	}
	writeJson(PROPOSALS, proposals);
	const missing = Object.values(proposals).filter((p) => !p).length;
	console.log(`\nwrote ${PROPOSALS}: ${leaves.length - missing} crops, ${missing} without a crop`);
}

export function grid(width: number, height: number): { cols: number; rows: number } {
	const cols = Math.max(3, Math.min(6, Math.round(width / TILE_TARGET / 1.6)));
	const rows = Math.max(2, Math.min(10, Math.round((height / width) * cols)));
	return { cols, rows };
}

async function cutOne(id: string, crop: Crop) {
	const meta = await sharp(pagePath(crop.page)).metadata();
	const W = meta.width!;
	const H = meta.height!;
	const region = {
		left: Math.round(crop.left * W),
		top: Math.round(crop.top * H),
		width: Math.round((crop.right - crop.left) * W),
		height: Math.round((crop.bottom - crop.top) * H)
	};
	const { data, info } = await sharp(pagePath(crop.page))
		.extract(region)
		.rotate(crop.rotate ?? 0)
		.removeAlpha()
		.raw()
		.toBuffer({ resolveWithObject: true });
	const { width, height } = info;
	const raw = { raw: { width, height, channels: 3 as const } };
	const dir = join(OUT, id);
	mkdirSync(dir, { recursive: true });
	await sharp(data, raw).webp({ quality: 82 }).toFile(join(dir, 'full.webp'));
	const { cols, rows } = grid(width, height);
	const ink: number[] = [];
	const tiles: Promise<unknown>[] = [];
	for (let r = 0; r < rows; r++) {
		for (let c = 0; c < cols; c++) {
			const left = Math.floor((c * width) / cols);
			const top = Math.floor((r * height) / rows);
			const w = Math.floor(((c + 1) * width) / cols) - left;
			const h = Math.floor(((r + 1) * height) / rows) - top;
			let sum = 0;
			for (let y = top; y < top + h; y += 2) {
				for (let x = left; x < left + w; x += 2) {
					const i = (y * width + x) * 3;
					sum += (data[i] + data[i + 1] + data[i + 2]) / 765;
				}
			}
			ink.push(round(1 - sum / (Math.ceil(h / 2) * Math.ceil(w / 2))));
			tiles.push(
				sharp(data, raw)
					.extract({ left, top, width: w, height: h })
					.webp({ quality: 82 })
					.toFile(join(dir, `${r * cols + c}.webp`))
			);
		}
	}
	await Promise.all(tiles);
	return { width, height, cols, rows, ink };
}

async function cut() {
	extract();
	const source = process.argv.includes('--proposals') ? PROPOSALS : CROPS;
	const all = readJson<Record<string, Crop | null>>(source, {});
	const crops = Object.fromEntries(Object.entries(all).filter(([, c]) => c)) as Record<
		string,
		Crop
	>;
	rmSync(OUT, { recursive: true, force: true });
	mkdirSync(OUT, { recursive: true });
	const manifest: Record<
		string,
		{ width: number; height: number; cols: number; rows: number; ink: number[] }
	> = {};
	const ids = Object.keys(crops);
	let done = 0;
	const work = async (id: string) => {
		manifest[id] = await cutOne(id, crops[id]);
		process.stdout.write(`\r${++done}/${ids.length}`);
	};
	const queue = [...ids];
	await Promise.all(
		Array.from({ length: Math.max(1, availableParallelism() - 1) }, async () => {
			while (queue.length) await work(queue.shift()!);
		})
	);
	writeFileSync(join(OUT, 'manifest.json'), JSON.stringify(manifest));
	console.log(`\ncut ${ids.length} entries into ${OUT}`);
}

const command = process.argv[2];
if (command === 'propose') await proposeAll();
else if (command === 'cut') await cut();
else if (command === 'pages') extract();
else {
	console.error('usage: node scripts/binasdle.ts propose | cut [--proposals] | pages');
	process.exit(1);
}
