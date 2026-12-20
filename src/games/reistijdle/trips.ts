import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { mkdir, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Leg } from '#lib/board.ts';
import { addDays, today, weekday } from '#lib/day.ts';
import { report } from '#lib/server/errors.ts';
import type { Pair, Trip } from '#lib/server/puzzles/estimate.ts';

const API = 'https://gateway.apiportal.ns.nl/reisinformatie-api/api/v3/trips';
const GAP_MS = 1500;
const TUESDAY = 1;

interface NsStop {
	name: string;
	plannedDateTime: string;
	plannedTrack?: string;
}

interface NsLeg {
	travelType: string;
	cancelled?: boolean;
	product?: { number?: string; longCategoryName?: string; categoryCode?: string };
	origin: NsStop;
	destination: NsStop;
}

interface NsTrip {
	plannedDurationInMinutes: number;
	status?: string;
	legs: NsLeg[];
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const key = (pair: Pair) => `${pair.from}-${pair.to}`;

const clock = (iso: string) => iso.slice(11, 16);

export function midday(from: string): string {
	let date = addDays(from, 2);
	while (weekday(date) !== TUESDAY) date = addDays(date, 1);
	return `${date}T12:00:00`;
}

export function fastest(trips: NsTrip[]): Trip | null {
	const usable = trips.filter(
		(t) => t.status !== 'CANCELLED' && t.legs.every((l) => !l.cancelled) && t.legs.length
	);
	if (!usable.length) return null;
	const best = usable.reduce((a, b) =>
		b.plannedDurationInMinutes < a.plannedDurationInMinutes ? b : a
	);
	const legs: Leg[] = best.legs
		.filter((l) => l.travelType === 'PUBLIC_TRANSIT')
		.map((l) => ({
			train: [l.product?.longCategoryName ?? l.product?.categoryCode, l.product?.number]
				.filter(Boolean)
				.join(' '),
			from: l.origin.name,
			departure: clock(l.origin.plannedDateTime),
			departureTrack: l.origin.plannedTrack ?? null,
			to: l.destination.name,
			arrival: clock(l.destination.plannedDateTime),
			arrivalTrack: l.destination.plannedTrack ?? null
		}));
	return { minutes: best.plannedDurationInMinutes, legs };
}

export class TripCache {
	private readonly dir: string;
	private readonly known = new Map<string, Trip>();
	private loaded = false;
	private running = false;

	constructor(dir: string) {
		this.dir = dir;
	}

	private load() {
		if (this.loaded) return;
		this.loaded = true;
		if (!existsSync(this.dir)) return;
		for (const file of readdirSync(this.dir)) {
			if (!file.endsWith('.json')) continue;
			try {
				this.known.set(file.slice(0, -5), JSON.parse(readFileSync(join(this.dir, file), 'utf8')));
			} catch (err) {
				report(err, 'trips');
			}
		}
	}

	get(pair: Pair): Trip | null {
		this.load();
		const found = this.known.get(key(pair));
		if (found) return found;
		const file = join(this.dir, `${key(pair)}.json`);
		if (!existsSync(file)) return null;
		try {
			const trip: Trip = JSON.parse(readFileSync(file, 'utf8'));
			this.known.set(key(pair), trip);
			return trip;
		} catch (err) {
			report(err, 'trips');
			return null;
		}
	}

	async warm(pairs: Pair[], apiKey: string | undefined) {
		this.load();
		if (!apiKey || this.running) return;
		this.running = true;
		try {
			await mkdir(this.dir, { recursive: true });
			for (const pair of pairs) {
				if (this.known.has(key(pair))) continue;
				try {
					const trip = await this.fetch(pair, apiKey);
					if (trip) {
						const file = join(this.dir, `${key(pair)}.json`);
						await writeFile(`${file}.tmp`, JSON.stringify(trip));
						await rename(`${file}.tmp`, file);
						this.known.set(key(pair), trip);
					}
				} catch (err) {
					report(err, 'trips');
				}
				await sleep(GAP_MS);
			}
		} finally {
			this.running = false;
		}
	}

	private async fetch(pair: Pair, apiKey: string): Promise<Trip | null> {
		const params = new URLSearchParams({
			fromStation: pair.from,
			toStation: pair.to,
			dateTime: midday(today()),
			searchForArrival: 'false'
		});
		const response = await fetch(`${API}?${params}`, {
			headers: { 'Ocp-Apim-Subscription-Key': apiKey },
			signal: AbortSignal.timeout(20_000)
		});
		if (!response.ok) throw new Error(`NS trips ${key(pair)}: ${response.status}`);
		const body = (await response.json()) as { trips?: NsTrip[] };
		return fastest(body.trips ?? []);
	}
}
