<script lang="ts">
	import '#lib/ui/base.css';

	let { data } = $props();
</script>

<svelte:head>
	<title>dles</title>
</svelte:head>

<main class="home">
	<h1 class="hero-title home__title">dles</h1>
	<ul class="home__games">
		{#each data.games as game (game.id)}
			<li>
				<a class="home__game" href="/{game.id}" style:--main={game.main}>
					<b class="home__name">{game.name}</b>
					<span class="home__description">{game.description}</span>
				</a>
			</li>
		{/each}
	</ul>
</main>

<style>
	:global(:root) {
		--bg: light-dark(#f4f5f6, #15191c);
	}

	.home {
		max-width: var(--wide);
		margin: 0 auto;
		padding: 32px 12px;
	}

	.home__title {
		margin-bottom: 16px;
	}

	.home__games {
		display: grid;
		gap: 10px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.home__game {
		display: flex;
		flex-direction: column;
		gap: 2px;
		padding: 14px 16px;
		border-radius: var(--radius);
		background: var(--main);
		color: #fff;
		text-decoration: none;
		box-shadow: var(--shadow);

		&:hover {
			color: #fff;
			box-shadow: var(--shadow-high);
		}
	}

	.home__name {
		font-size: 17px;
	}

	.home__description {
		font-size: 14px;
		opacity: 0.85;
	}
</style>
