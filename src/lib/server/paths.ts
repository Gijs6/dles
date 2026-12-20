import { join } from 'node:path';
import { DATA_DIR } from '$app/env/private';

export function dataDir(game: string, ...parts: string[]): string {
	return join(DATA_DIR || '.data', game, ...parts);
}
