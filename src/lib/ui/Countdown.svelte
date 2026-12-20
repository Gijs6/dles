<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { nextDayStart } from '#lib/day.ts';

	let { label }: { label: string } = $props();

	let remaining = $state<number | null>(null);

	$effect(() => {
		const target = nextDayStart();
		const tick = () => {
			remaining = Math.max(0, target - Date.now());
			if (remaining === 0) {
				clearInterval(timer);
				invalidateAll();
			}
		};
		const timer = setInterval(tick, 1000);
		tick();
		return () => clearInterval(timer);
	});

	const pad = (n: number) => String(n).padStart(2, '0');

	const text = $derived.by(() => {
		if (remaining === null) return '--:--:--';
		const s = Math.ceil(remaining / 1000);
		return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
	});

	const id = $props.id();
</script>

<div class="countdown">
	<span class="countdown__label" {id}>{label}</span>
	<output class="countdown__value tabular" role="timer" aria-live="off" aria-labelledby={id}
		>{text}</output
	>
</div>

<style>
	.countdown {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
		padding-top: 12px;
		border-top: 1px solid var(--divider);
		font-size: 14px;
		color: var(--muted);
	}

	.countdown__value {
		font-size: 20px;
		font-weight: 700;
		color: var(--ink);
	}
</style>
