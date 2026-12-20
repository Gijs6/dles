import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { existsSync, readFileSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ command }) => ({
	define: {
		__APP_BUILD__: JSON.stringify(
			command === 'build' && existsSync('VERSION') ? readFileSync('VERSION', 'utf8').trim() : 'dev'
		)
	},
	server: {
		host: true,
		port: 4000,
		allowedHosts: true
	},
	plugins: [
		sveltekit({
			compilerOptions: {
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter()
		})
	],
	test: {
		expect: { requireAssertions: true },
		include: ['src/**/*.test.ts']
	}
}));
