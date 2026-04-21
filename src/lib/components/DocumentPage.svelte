<script lang="ts">
	import { resolve } from '$app/paths';
	import type { LegalDocument, RiskLevel, PracticeField } from '$lib/data/documents';
	import PdfViewer from './PdfViewer.svelte';
	import Chatbot from './Chatbot.svelte';

	type Props = {
		document: LegalDocument;
		pdfSrc: string;
	};

	let { document: doc, pdfSrc }: Props = $props();

	let injected = $state<{ text: string; v: number } | null>(null);
	let injectionCount = 0;

	function sendToChat(text: string) {
		injectionCount += 1;
		injected = { text, v: injectionCount };
	}

	const RISK_META: Record<RiskLevel, { label: string; className: string }> = {
		1: { label: 'Faible', className: 'risk-1' },
		2: { label: 'Modéré', className: 'risk-2' },
		3: { label: 'Élevé', className: 'risk-3' },
		4: { label: 'Critique', className: 'risk-4' }
	};

	const FIELD_CLASS: Record<PracticeField, string> = {
		Corporate: 'field-corporate',
		'IP/IT': 'field-ipit',
		Contentieux: 'field-contentieux',
		Conformité: 'field-conformite',
		Support: 'field-support'
	};

	const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
		day: '2-digit',
		month: 'long',
		year: 'numeric'
	});
</script>

<article class="doc">
	<nav class="breadcrumbs" aria-label="Fil d'Ariane">
		<a href={resolve('/')}>Dossiers actifs</a>
		<span aria-hidden="true">›</span>
		<span class="current">{doc.field}</span>
	</nav>

	<header class="head">
		<div class="head-main">
			<span class="field-badge {FIELD_CLASS[doc.field]}">{doc.field}</span>
			<h1>{doc.title}</h1>
			<p class="typology">
				<span>{doc.typology}</span>
				<span class="bullet" aria-hidden="true">•</span>
				<span>{doc.pages} pages</span>
				<span class="bullet" aria-hidden="true">•</span>
				<span>Mis à jour le {dateFormatter.format(new Date(doc.updatedAt))}</span>
			</p>
		</div>

		<aside class="meta">
			<div
				class="risk-card {RISK_META[doc.risk].className}"
				title="Niveau de risque : {RISK_META[doc.risk].label}"
			>
				<span class="risk-eyebrow">Niveau de risque</span>
				<span class="risk-value">
					<span class="risk-dots" aria-hidden="true">
						{#each [1, 2, 3, 4] as level (level)}
							<span class="dot" class:on={level <= doc.risk}></span>
						{/each}
					</span>
					<strong>{doc.risk}/4</strong>
					<span>{RISK_META[doc.risk].label}</span>
				</span>
			</div>
		</aside>
	</header>

	{#if doc.collaborators.length > 0}
		<section class="team" aria-label="Équipe en charge">
			<span class="team-label">
				Équipe — {doc.collaborators.length} collaborateur{doc.collaborators.length > 1
					? '·rices'
					: ''}
			</span>
			<ul class="people">
				{#each doc.collaborators as person (person.id)}
					<li>
						<img src={person.photo} alt="" aria-hidden="true" loading="lazy" />
						<span class="person-name">{person.name}</span>
						<span class="person-role">{person.role}</span>
					</li>
				{/each}
			</ul>
		</section>
	{/if}

	<section class="viewer-section" aria-label="Prévisualisation du document">
		<div class="panel-col">
			<Chatbot {injected} locked={doc.risk === 4} />
		</div>
		<div class="pdf-col">
			<PdfViewer src={pdfSrc} onSendSelection={sendToChat} />
		</div>
	</section>

	<footer class="excerpt">
		<span class="excerpt-label">Extrait</span>
		<p>{doc.preview}</p>
	</footer>
</article>

<style>
	.doc {
		display: flex;
		flex-direction: column;
		gap: 1.75rem;
	}

	.breadcrumbs {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.82rem;
		color: #64748b;
	}

	.breadcrumbs a {
		color: #475569;
		text-decoration: none;
		border-bottom: 1px dotted #94a3b8;
	}

	.breadcrumbs a:hover {
		color: #0f172a;
	}

	.breadcrumbs .current {
		color: #0f172a;
		font-weight: 500;
	}

	.head {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 2rem;
		align-items: start;
	}

	@media (max-width: 720px) {
		.head {
			grid-template-columns: 1fr;
		}
	}

	.head-main {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
	}

	.head-main h1 {
		margin: 0;
		font-size: clamp(1.5rem, 3.4vw, 2.1rem);
		font-weight: 700;
		letter-spacing: -0.02em;
		line-height: 1.15;
		color: #0f172a;
	}

	.typology {
		margin: 0;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
		color: #475569;
		font-size: 0.9rem;
	}

	.typology .bullet {
		color: #cbd5e1;
	}

	.field-badge {
		display: inline-block;
		width: fit-content;
		padding: 3px 10px;
		font-size: 0.72rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		border-radius: 999px;
		border: 1px solid transparent;
	}

	.field-corporate {
		background: #eff6ff;
		color: #1d4ed8;
		border-color: #bfdbfe;
	}
	.field-ipit {
		background: #f5f3ff;
		color: #6d28d9;
		border-color: #ddd6fe;
	}
	.field-contentieux {
		background: #fef2f2;
		color: #b91c1c;
		border-color: #fecaca;
	}
	.field-conformite {
		background: #ecfdf5;
		color: #047857;
		border-color: #a7f3d0;
	}
	.field-support {
		background: #f1f5f9;
		color: #334155;
		border-color: #cbd5e1;
	}

	.risk-card {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		padding: 0.75rem 1rem;
		border-radius: 10px;
		border: 1px solid transparent;
		min-width: 200px;
	}

	.risk-eyebrow {
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: currentColor;
		opacity: 0.8;
	}

	.risk-value {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.9rem;
	}

	.risk-value strong {
		font-size: 1.05rem;
		font-variant-numeric: tabular-nums;
	}

	.risk-dots {
		display: inline-flex;
		gap: 3px;
	}

	.risk-dots .dot {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: rgba(15, 23, 42, 0.12);
	}

	.risk-1 {
		background: #f0fdf4;
		color: #166534;
		border-color: #bbf7d0;
	}
	.risk-1 .risk-dots .dot.on {
		background: #22c55e;
	}
	.risk-2 {
		background: #fefce8;
		color: #854d0e;
		border-color: #fde68a;
	}
	.risk-2 .risk-dots .dot.on {
		background: #eab308;
	}
	.risk-3 {
		background: #fff7ed;
		color: #9a3412;
		border-color: #fed7aa;
	}
	.risk-3 .risk-dots .dot.on {
		background: #f97316;
	}
	.risk-4 {
		background: #fef2f2;
		color: #991b1b;
		border-color: #fecaca;
	}
	.risk-4 .risk-dots .dot.on {
		background: #ef4444;
	}

	.team {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
		padding: 1rem 1.1rem;
		background: #fff;
		border: 1px solid #e2e8f0;
		border-radius: 10px;
	}

	.team-label {
		font-family: 'Georgia', 'Times New Roman', serif;
		font-style: italic;
		font-size: 0.8rem;
		color: #64748b;
	}

	.people {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
		gap: 0.6rem;
	}

	.people li {
		display: grid;
		grid-template-columns: 32px 1fr;
		grid-template-rows: auto auto;
		column-gap: 0.6rem;
		align-items: center;
	}

	.people img {
		width: 32px;
		height: 32px;
		border-radius: 50%;
		object-fit: cover;
		grid-row: 1 / span 2;
		box-shadow: 0 0 0 2px #fff, 0 0 0 3px #e2e8f0;
	}

	.person-name {
		font-size: 0.85rem;
		font-weight: 600;
		color: #0f172a;
		line-height: 1.2;
	}

	.person-role {
		font-size: 0.75rem;
		color: #64748b;
		line-height: 1.2;
	}

	.viewer-section {
		width: 100%;
		display: flex;
		gap: 1rem;
		align-items: stretch;
	}

	.panel-col {
		flex: 0 0 40%;
		min-width: 0;
		min-height: 0;
	}

	.pdf-col {
		flex: 0 0 60%;
		min-width: 0;
		min-height: 0;
	}

	@media (max-width: 860px) {
		.viewer-section {
			flex-direction: column;
		}
	}

	.excerpt {
		padding: 1.1rem 1.25rem;
		background: #fff;
		border: 1px solid #e2e8f0;
		border-radius: 10px;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.excerpt-label {
		font-size: 0.7rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: #64748b;
	}

	.excerpt p {
		margin: 0;
		font-family: 'Georgia', 'Times New Roman', serif;
		font-size: 0.95rem;
		line-height: 1.55;
		color: #334155;
	}
</style>
