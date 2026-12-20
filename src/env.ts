import { defineEnvVars } from '@sveltejs/kit/env';

const optional = (value: string | undefined) => value || undefined;

export const variables = defineEnvVars({
	DLES_SEED: {
		schema: optional,
		description: 'Secret seed for every daily schedule. Changing it changes every answer.'
	},
	DATA_DIR: {
		schema: optional,
		description: 'Writable folder with one subfolder per game for caches (default .data).'
	},
	BINAS_DIR: {
		schema: optional,
		description: 'Folder with the generated Binasdle crops and tiles (default .binas).'
	},
	NS_API_KEY: {
		schema: optional,
		description: 'Key for the NS Reisinformatie API, used by the Reistijdle warmer.'
	}
});
