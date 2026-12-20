<script lang="ts">
	import { untrack } from 'svelte';
	import config from '#games/binasdle/config.ts';
	import type { Crop } from '#games/binasdle/crops.ts';
	import '#lib/ui/base.css';
	import { themeVars } from '#lib/ui/theme.ts';

	type Entry = { id: string; title: string; page: number; crop: Crop | null; status: string };

	let { data }: { data: { entries: Entry[] } } = $props();

	const STEP = 0.005;
	const EDGES = ['top', 'bottom', 'left', 'right'] as const;

	const initial = untrack(() => data.entries);
	let entries = $state(initial.map((e) => ({ ...e, crop: e.crop ? { ...e.crop } : null })));
	let index = $state(
		Math.max(
			0,
			initial.findIndex((e) => e.status === 'open')
		)
	);
	let filter = $state<'all' | 'open' | 'approved' | 'rejected'>('all');
	let saving = $state(false);

	const entry = $derived(entries[index]);
	const counts = $derived({
		open: entries.filter((e) => e.status === 'open').length,
		approved: entries.filter((e) => e.status === 'approved').length,
		rejected: entries.filter((e) => e.status === 'rejected').length
	});
	const visible = $derived(
		entries.flatMap((e, i) => (filter === 'all' || e.status === filter ? [i] : []))
	);

	async function save(status: 'approved' | 'rejected' | 'open') {
		saving = true;
		try {
			const response = await fetch('/dev/binasdle/save', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ id: entry.id, status, crop: entry.crop })
			});
			if (!response.ok) throw new Error(String(response.status));
			entry.status = status;
			if (status !== 'open') next();
		} finally {
			saving = false;
		}
	}

	function next() {
		const after = entries.findIndex((e, i) => i > index && e.status === 'open');
		if (after >= 0) index = after;
	}

	function nudge(edge: (typeof EDGES)[number], by: number) {
		if (!entry.crop)
			entry.crop = { page: entry.page, top: 0.05, bottom: 0.95, left: 0.05, right: 0.95 };
		entry.crop[edge] = Math.round(Math.min(1, Math.max(0, entry.crop[edge] + by)) * 1000) / 1000;
	}

	function rotate() {
		if (!entry.crop) return;
		entry.crop.rotate = (((entry.crop.rotate ?? 0) + 90) % 360) as Crop['rotate'];
		if (!entry.crop.rotate) delete entry.crop.rotate;
	}

	function keys(event: KeyboardEvent) {
		if (saving || event.target instanceof HTMLInputElement) return;
		if (event.key === 'a') save('approved');
		else if (event.key === 'f') save('rejected');
		else if (event.key === 'ArrowRight') index = Math.min(entries.length - 1, index + 1);
		else if (event.key === 'ArrowLeft') index = Math.max(0, index - 1);
		else return;
		event.preventDefault();
	}
</script>

<svelte:head><title>Binasdle crops nakijken</title></svelte:head>
<svelte:window onkeydown={keys} />

<div class="review" style={themeVars(config)}>
	<aside>
		<h1>Crops nakijken</h1>
		<p class="counts tabular">
			{counts.approved} goed, {counts.rejected} afgekeurd, {counts.open} open
		</p>
		<select bind:value={filter}>
			<option value="all">Alles</option>
			<option value="open">Open</option>
			<option value="approved">Goedgekeurd</option>
			<option value="rejected">Afgekeurd</option>
		</select>
		<ol>
			{#each visible as i (i)}
				<li>
					<button
						type="button"
						class={entries[i].status}
						class:current={i === index}
						onclick={() => (index = i)}
					>
						<b>{entries[i].id}</b>
						{entries[i].title}
					</button>
				</li>
			{/each}
		</ol>
	</aside>

	<main>
		<header>
			<h2><b>{entry.id}</b> {entry.title} <span class="muted">pagina {entry.page}</span></h2>
			<div class="actions">
				<button
					type="button"
					class="button"
					disabled={saving || !entry.crop}
					onclick={() => save('approved')}>Goed (a)</button
				>
				<button
					type="button"
					class="button button--secondary"
					disabled={saving}
					onclick={() => save('rejected')}>Afkeuren (f)</button
				>
				<button
					type="button"
					class="button button--secondary"
					disabled={saving}
					onclick={() => save('open')}>Terug naar open</button
				>
			</div>
		</header>

		<div class="tools">
			{#each EDGES as edge (edge)}
				<span class="tool">
					{edge}
					<button type="button" onclick={() => nudge(edge, -STEP)}>−</button>
					<span class="tabular">{entry.crop ? entry.crop[edge].toFixed(3) : '–'}</span>
					<button type="button" onclick={() => nudge(edge, STEP)}>+</button>
				</span>
			{/each}
			<button type="button" class="tool" onclick={rotate}>draai {entry.crop?.rotate ?? 0}°</button>
			<span class="status {entry.status}">{entry.status}</span>
		</div>

		<div class="views">
			<div class="page">
				<img src="/dev/binasdle/page/{entry.page}" alt="Pagina {entry.page}" />
				{#if entry.crop}
					<span
						class="box"
						style:top="{entry.crop.top * 100}%"
						style:left="{entry.crop.left * 100}%"
						style:width="{(entry.crop.right - entry.crop.left) * 100}%"
						style:height="{(entry.crop.bottom - entry.crop.top) * 100}%"
					></span>
				{/if}
			</div>
			{#if entry.crop}
				{@const c = entry.crop}
				<div class="crop">
					<div
						class="cut"
						style:aspect-ratio="{(c.right - c.left) * 1339} / {(c.bottom - c.top) * 1890}"
						style:rotate="{c.rotate ?? 0}deg"
					>
						<img
							src="/dev/binasdle/page/{entry.page}"
							alt=""
							style:width="{100 / (c.right - c.left)}%"
							style:left="{(-c.left / (c.right - c.left)) * 100}%"
							style:top="{(-c.top / (c.bottom - c.top)) * 100}%"
						/>
					</div>
				</div>
			{/if}
		</div>
	</main>
</div>

<style>
	.review {
		display: grid;
		grid-template-columns: 280px minmax(0, 1fr);
		height: 100dvh;
		background: var(--chip);
		color: var(--ink);
		font-family: var(--font);
	}

	aside {
		display: flex;
		flex-direction: column;
		gap: 8px;
		min-height: 0;
		padding: 16px;
		border-right: 1px solid var(--divider);
		background: var(--card);

		h1 {
			font-size: 18px;
		}

		ol {
			flex: 1;
			margin: 0;
			padding: 0;
			overflow-y: auto;
			list-style: none;
		}

		li button {
			display: block;
			width: 100%;
			padding: 4px 8px;
			overflow: hidden;
			border: 0;
			border-left: 4px solid var(--ring);
			background: none;
			color: inherit;
			font: inherit;
			font-size: 13px;
			text-align: left;
			text-overflow: ellipsis;
			white-space: nowrap;
			cursor: pointer;

			&.approved {
				border-left-color: var(--hit);
			}

			&.rejected {
				border-left-color: var(--miss);
				color: var(--faint);
			}

			&.current {
				background: var(--chip);
			}
		}
	}

	.counts {
		font-size: 13px;
		color: var(--muted);
	}

	main {
		display: flex;
		flex-direction: column;
		gap: 12px;
		min-height: 0;
		padding: 16px 24px;
	}

	header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 12px;

		h2 {
			font-size: 18px;
			font-weight: 500;
		}
	}

	.actions {
		display: flex;
		gap: 8px;
	}

	.tools {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px;
		font-size: 13px;
	}

	.tool {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		padding: 4px 8px;
		border: 1px solid var(--divider);
		border-radius: 8px;
		background: var(--card);
		color: inherit;
		font: inherit;

		button {
			width: 24px;
			height: 24px;
			border: 0;
			border-radius: 6px;
			background: var(--chip);
			color: inherit;
			cursor: pointer;
		}
	}

	.status {
		font-weight: 700;

		&.approved {
			color: var(--hit);
		}

		&.rejected {
			color: var(--miss);
		}
	}

	.views {
		display: grid;
		flex: 1;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: 24px;
		min-height: 0;
	}

	.page {
		position: relative;
		align-self: start;
		max-height: 100%;
		aspect-ratio: 1339 / 1890;

		img {
			display: block;
			width: 100%;
			height: 100%;
		}
	}

	.box {
		position: absolute;
		outline: 3px solid var(--miss);
		box-shadow: 0 0 0 100vmax rgba(0, 0, 0, 0.25);
		pointer-events: none;
	}

	.page {
		overflow: hidden;
	}

	.crop {
		display: grid;
		place-items: start center;
		min-height: 0;
		overflow: auto;
	}

	.cut {
		position: relative;
		width: 100%;
		overflow: hidden;
		background: #fff;
		box-shadow: var(--shadow-high);

		img {
			position: absolute;
			max-width: none;
		}
	}
</style>
