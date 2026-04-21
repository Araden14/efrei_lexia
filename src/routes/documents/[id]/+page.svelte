<script lang="ts">
	import DocumentPage from '$lib/components/DocumentPage.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>{data.document.title} — Lexia</title>
</svelte:head>

<main class="page">
	<DocumentPage document={data.document} pdfSrc={data.pdfSrc} />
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
		width: 80%;
		margin: 0 auto;
		padding: 2.5rem 0 5rem;
	}
</style>
