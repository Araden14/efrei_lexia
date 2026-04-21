<script lang="ts">
	import DocumentList from '$lib/components/DocumentList.svelte';
	import { documents } from '$lib/data/documents';
</script>

<svelte:head>
	<title>Lexia — Espace documentaire</title>
</svelte:head>

<main class="page">
	<header class="hero">
		<p class="eyebrow">Lexia · Cabinet Juridique</p>
		<h1>Espace documentaire</h1>
		<p class="lede">
			Retrouvez l'ensemble des dossiers en cours, classés par pôle de compétence et
			hiérarchisés selon leur niveau de risque.
		</p>
	</header>

	<DocumentList {documents} title="Dossiers actifs" />
</main>

<style>
	:global(body) {
		margin: 0;
		font-family:
			'Inter',
			system-ui,
			-apple-system,
			Segoe UI,
			Roboto,
			sans-serif;
		color: #0f172a;
		background: #f8fafc;
		-webkit-font-smoothing: antialiased;
	}

	.page {
		max-width: 1200px;
		margin: 0 auto;
		padding: 3rem 1.5rem 5rem;
	}

	.hero {
		margin-bottom: 2.5rem;
	}

	.eyebrow {
		margin: 0 0 0.5rem;
		font-size: 0.75rem;
		font-weight: 600;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: #64748b;
	}

	.hero h1 {
		margin: 0 0 0.75rem;
		font-size: clamp(1.75rem, 4vw, 2.5rem);
		font-weight: 700;
		letter-spacing: -0.02em;
	}

	.lede {
		margin: 0;
		max-width: 55ch;
		color: #475569;
		line-height: 1.55;
	}
</style>
