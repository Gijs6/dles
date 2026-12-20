import { writeFileSync } from 'node:fs';

const YEAR = 2025;
const SITE = 'https://dashboards.ns.nl';
const OUT = new URL('../src/data/stations.json', import.meta.url);
const GAP_MS = 400;

interface Listed {
	code: string;
	name: string;
	slug: string;
	lat: number;
	lng: number;
	type: string;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function page(path: string): Promise<string> {
	for (let attempt = 0; ; attempt++) {
		const response = await fetch(SITE + path, { headers: { 'user-agent': 'dles-data-script' } });
		if (response.ok) return (await response.text()).replaceAll('\\"', '"');
		if (attempt === 3) throw new Error(`${path}: ${response.status}`);
		await sleep(2000 * 2 ** attempt);
	}
}

function listed(html: string): Listed[] {
	const seen = new Map<string, Listed>();
	const pattern =
		/\{"code":"[^"]+","name":"[^"]+","slug":"[^"]+","lat":[\d.]+,"lng":[\d.]+,"type":"[^"]+"/g;
	for (const match of html.matchAll(pattern)) {
		const station = JSON.parse(match[0] + '}') as Listed;
		seen.set(station.code, station);
	}
	return [...seen.values()];
}

function boardings(html: string): number | null {
	const text = html
		.replace(/<script[\s\S]*?<\/script>/g, '')
		.replace(/<[^>]+>/g, '|')
		.replace(/(\|\s*)+/g, '|');
	const match = /\|In- en uitstappers\|([\d.]+)\|/.exec(text);
	return match ? Number(match[1].replaceAll('.', '')) : null;
}

const index = await page(`/reizigersgedrag?jaar=${YEAR}`);
const all = listed(index).filter((s) => s.type === 'ns' || s.type === 'ns-other');
console.log(`${all.length} NS stations listed`);

const stations = [];
for (const [i, s] of all.entries()) {
	const value = boardings(await page(`/reizigersgedrag/${s.slug}?jaar=${YEAR}`));
	process.stdout.write(`\r${i + 1}/${all.length} ${s.name.padEnd(40)}`);
	if (value) {
		stations.push({ code: s.code, name: s.name, lat: s.lat, lon: s.lng, reizigers: value });
	}
	await sleep(GAP_MS);
}

stations.sort((a, b) => a.name.localeCompare(b.name, 'nl'));
writeFileSync(
	OUT,
	JSON.stringify(
		{
			source: `${SITE}/reizigersgedrag`,
			year: YEAR,
			metric: 'In- en uitstappers per gemiddelde werkdag in NS-treinen',
			stations
		},
		null,
		'\t'
	) + '\n'
);
console.log(`\nwrote ${stations.length} stations`);
