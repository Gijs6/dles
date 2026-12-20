import { PUZZLES } from '#games/server.ts';
import { report } from './errors.ts';

const INTERVAL_MS = 60 * 60_000;

let started = false;

function warmAll() {
	for (const puzzles of Object.values(PUZZLES)) {
		for (const puzzle of puzzles) {
			try {
				puzzle.warm();
			} catch (err) {
				report(err, 'warm');
			}
		}
	}
}

export function startWarmers() {
	if (started) return;
	started = true;
	warmAll();
	setInterval(warmAll, INTERVAL_MS).unref();
}
