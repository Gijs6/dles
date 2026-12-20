<script lang="ts">
	import { useGame } from '#lib/ui/context.ts';
	import Icon from '#lib/ui/Icon.svelte';

	let {
		data
	}: {
		data: {
			id: string;
			path: string;
			title: string;
			src: string;
			width: number;
			height: number;
			href: string;
		};
	} = $props();

	const { href } = useGame();
</script>

<div class="binas-reveal">
	<img
		class="binas-reveal__image"
		src={href(data.src)}
		alt="Binas {data.id}, {data.title}"
		width={data.width}
		height={data.height}
	/>
	<a
		class="button button--secondary binas-reveal__link"
		href={data.href}
		target="_blank"
		rel="noopener noreferrer external"
	>
		Bekijk in Binas
		<Icon name="go" size={16} stroke={2.6} />
	</a>
</div>

<style>
	.binas-reveal {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	.binas-reveal__image {
		display: block;
		width: 100%;
		height: auto;
		max-height: 60vh;
		object-fit: contain;
		border-radius: var(--radius);
		background: var(--image-bg);
		box-shadow: inset 0 0 0 1px var(--divider);
	}

	.binas-reveal__link {
		align-self: flex-start;
	}
</style>
