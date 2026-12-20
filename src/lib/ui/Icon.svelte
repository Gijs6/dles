<script lang="ts" module>
	export const PATHS = {
		help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.6.3-1 .8-1 1.5v.4"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>',
		stats: '<path d="M5 19V11M12 19V5M19 19v-6"/>',
		archive: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/>',
		x: '<path d="M7 7l10 10M17 7L7 17"/>',
		check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
		up: '<path d="M12 19V6M6.5 11.5L12 6l5.5 5.5"/>',
		down: '<path d="M12 5v13M6.5 12.5L12 18l5.5-5.5"/>',
		go: '<path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/>',
		back: '<path d="M19 12H6M11 6.5L5.5 12l5.5 5.5"/>',
		prev: '<path d="M14.5 6l-6 6 6 6"/>',
		next: '<path d="M9.5 6l6 6-6 6"/>',
		copy: '<rect x="8" y="8" width="11" height="12" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
		bug: '<rect x="7" y="7" width="10" height="13" rx="5"/><path d="M12 11v9M4 13h3M17 13h3M5 8l2.5 2M19 8l-2.5 2M5 19l2.5-2M19 19l-2.5-2M9 7a3 3 0 0 1 6 0"/>'
	};

	export type IconName = keyof typeof PATHS;
</script>

<script lang="ts">
	let {
		name,
		size = 20,
		stroke = 2.2
	}: { name: IconName; size?: number; stroke?: number } = $props();
</script>

<svg
	width={size}
	height={size}
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width={stroke}
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
>
	{@html PATHS[name]}
</svg>

<style>
	svg {
		flex: none;
	}
</style>
