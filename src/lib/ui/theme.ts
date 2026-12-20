import type { GameConfig } from '#lib/config.ts';

function rgb(hex: string): number[] {
	const n = parseInt(hex.slice(1), 16);
	return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function mix(from: string, to: string, amount: number): string {
	const a = rgb(from);
	const b = rgb(to);
	return (
		'#' +
		a
			.map((v, i) =>
				Math.round(v + (b[i] - v) * amount)
					.toString(16)
					.padStart(2, '0')
			)
			.join('')
	);
}

export function themeVars({ main, accent }: GameConfig): string {
	const vars = {
		'--main': main,
		'--accent': accent,
		'--main-text': `light-dark(${main}, ${mix(main, '#ffffff', 0.5)})`,
		'--tint': `light-dark(${mix('#ffffff', main, 0.1)}, ${mix('#22282c', main, 0.4)})`,
		'--soft': `light-dark(${mix('#ffffff', main, 0.45)}, ${mix('#22282c', main, 0.7)})`,
		'--bg': `light-dark(${mix('#ffffff', main, 0.13)}, ${mix('#0b0d0e', main, 0.2)})`,
		'--band': `light-dark(${main}, ${mix(main, '#111416', 0.25)})`
	};
	return Object.entries(vars)
		.map(([k, v]) => `${k}: ${v};`)
		.join(' ');
}

export function favicon(game: GameConfig): string {
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="${game.main}"/><text x="16" y="23" font-family="system-ui,sans-serif" font-size="20" font-weight="800" text-anchor="middle" fill="#fff">${game.name[0]}</text><rect x="9" y="26" width="14" height="2.5" rx="1.25" fill="${game.accent}"/></svg>`;
	return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
