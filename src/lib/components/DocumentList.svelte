<script lang="ts">
	import { resolve } from '$app/paths';
	import type { LegalDocument, RiskLevel, PracticeField } from '$lib/data/documents';

	const MAX_AVATARS = 3;

	type Props = {
		documents: LegalDocument[];
		title?: string;
	};

	let { documents, title = 'Documents' }: Props = $props();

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
		month: 'short',
		year: 'numeric'
	});
</script>

<section class="document-list" aria-label={title}>
	<header class="list-header">
		<h2>{title}</h2>
		<span class="count">{documents.length} documents</span>
	</header>

	<ul class="grid">
		{#each documents as doc (doc.id)}
			<li>
				<a class="card" href={resolve('/documents/[id]', { id: doc.id })} aria-label={doc.title}>
				<div class="thumb" aria-hidden="true">
					<div class="thumb-chrome">
						<span class="dot"></span>
						<span class="dot"></span>
						<span class="dot"></span>
					</div>
					<div class="thumb-body">
						<p class="thumb-text">{doc.preview}</p>
					</div>
					<div class="thumb-meta">
						<span>{doc.pages} p.</span>
						<span>{dateFormatter.format(new Date(doc.updatedAt))}</span>
					</div>
				</div>

				<div class="info">
					<div class="info-top">
						<span class="field-badge {FIELD_CLASS[doc.field]}">{doc.field}</span>
						<h3 class="title" title={doc.title}>{doc.title}</h3>
					</div>

					<div class="typology-row">
						<span class="typology">{doc.typology}</span>
						<span
							class="risk {RISK_META[doc.risk].className}"
							title="Niveau de risque : {RISK_META[doc.risk].label}"
						>
							<span class="risk-dots" aria-hidden="true">
								{#each [1, 2, 3, 4] as level (level)}
									<span class="dot" class:on={level <= doc.risk}></span>
								{/each}
							</span>
							<span class="risk-label">
								Risque {doc.risk}/4 · {RISK_META[doc.risk].label}
							</span>
						</span>
					</div>

					{#if doc.collaborators.length > 0}
						{@const visible = doc.collaborators.slice(0, MAX_AVATARS)}
						{@const overflow = doc.collaborators.length - visible.length}
						<div class="team">
							<span class="team-label">
								Équipe — {doc.collaborators.length} collaborateur{doc.collaborators.length > 1
									? '·rices'
									: ''}
							</span>
							<ul class="stack" aria-label="Intervenants sur le dossier">
								{#each visible as person, i (person.id)}
									<li
										class="avatar"
										style="z-index: {visible.length - i};"
										title="{person.name} — {person.role}"
									>
										<img src={person.photo} alt={person.name} loading="lazy" />
									</li>
								{/each}
								{#if overflow > 0}
									<li class="avatar more" aria-label="{overflow} autres intervenants">
										<span>+{overflow}</span>
									</li>
								{/if}
							</ul>
						</div>
					{/if}
				</div>
				</a>
			</li>
		{/each}
	</ul>
</section>

<style>
	.document-list {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}

	.list-header {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
	}

	.list-header h2 {
		margin: 0;
		font-size: 1.25rem;
		font-weight: 600;
		color: var(--fg, #0f172a);
		letter-spacing: -0.01em;
	}

	.count {
		font-size: 0.85rem;
		color: var(--muted, #64748b);
	}

	.grid {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
		gap: 1rem;
	}

	.card {
		display: grid;
		grid-template-columns: 110px 1fr;
		gap: 1rem;
		padding: 0.9rem;
		background: #fff;
		border: 1px solid #e2e8f0;
		border-radius: 12px;
		box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
		text-decoration: none;
		color: inherit;
		transition:
			transform 0.15s ease,
			box-shadow 0.15s ease,
			border-color 0.15s ease;
	}

	.card:focus-visible {
		outline: 2px solid #3b82f6;
		outline-offset: 2px;
	}

	.card:hover {
		transform: translateY(-1px);
		box-shadow: 0 6px 16px rgba(15, 23, 42, 0.08);
		border-color: #cbd5e1;
	}

	.thumb {
		position: relative;
		aspect-ratio: 3 / 4;
		background: linear-gradient(180deg, #fafafa 0%, #f1f5f9 100%);
		border: 1px solid #e2e8f0;
		border-radius: 6px;
		overflow: hidden;
		display: flex;
		flex-direction: column;
	}

	.thumb-chrome {
		display: flex;
		gap: 3px;
		padding: 5px 6px;
		background: #f8fafc;
		border-bottom: 1px solid #e2e8f0;
	}

	.thumb-chrome .dot {
		width: 5px;
		height: 5px;
		border-radius: 50%;
		background: #cbd5e1;
	}

	.thumb-body {
		flex: 1;
		padding: 6px 7px;
		overflow: hidden;
	}

	.thumb-text {
		margin: 0;
		font-size: 5px;
		line-height: 1.45;
		color: #475569;
		text-align: justify;
		font-family: 'Georgia', 'Times New Roman', serif;
	}

	.thumb-meta {
		display: flex;
		justify-content: space-between;
		padding: 4px 6px;
		border-top: 1px solid #e2e8f0;
		background: #f8fafc;
		font-size: 8px;
		color: #64748b;
	}

	.info {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		min-width: 0;
		gap: 0.75rem;
	}

	.info-top {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		min-width: 0;
	}

	.field-badge {
		display: inline-block;
		width: fit-content;
		padding: 2px 8px;
		font-size: 0.7rem;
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

	.title {
		margin: 0;
		font-size: 0.95rem;
		font-weight: 600;
		line-height: 1.3;
		color: #0f172a;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.typology-row {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.typology {
		font-size: 0.8rem;
		color: #475569;
	}

	.risk {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		padding: 3px 8px;
		border-radius: 6px;
		font-size: 0.72rem;
		font-weight: 500;
		width: fit-content;
	}

	.risk-dots {
		display: inline-flex;
		gap: 2px;
	}

	.risk-dots .dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: #e2e8f0;
	}

	.risk-1 {
		background: #f0fdf4;
		color: #166534;
	}
	.risk-1 .risk-dots .dot.on {
		background: #22c55e;
	}

	.risk-2 {
		background: #fefce8;
		color: #854d0e;
	}
	.risk-2 .risk-dots .dot.on {
		background: #eab308;
	}

	.risk-3 {
		background: #fff7ed;
		color: #9a3412;
	}
	.risk-3 .risk-dots .dot.on {
		background: #f97316;
	}

	.risk-4 {
		background: #fef2f2;
		color: #991b1b;
	}
	.risk-4 .risk-dots .dot.on {
		background: #ef4444;
	}

	.team {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		padding-top: 0.6rem;
		border-top: 1px dashed #e2e8f0;
	}

	.team-label {
		font-family: 'Georgia', 'Times New Roman', serif;
		font-style: italic;
		font-size: 0.72rem;
		color: #64748b;
		letter-spacing: 0.01em;
	}

	.stack {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
	}

	.avatar {
		--size: 26px;
		width: var(--size);
		height: var(--size);
		border-radius: 50%;
		overflow: hidden;
		background: #f1f5f9;
		box-shadow: 0 0 0 2px #fff;
		margin-left: -8px;
		transition:
			margin-left 0.25s cubic-bezier(0.4, 0, 0.2, 1),
			transform 0.2s ease;
	}

	.avatar:first-child {
		margin-left: 0;
	}

	.avatar img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.avatar.more {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		background: #0f172a;
		color: #f8fafc;
		font-size: 0.62rem;
		font-weight: 600;
		letter-spacing: 0.02em;
	}

	.card:hover .avatar {
		margin-left: -4px;
	}

	.card:hover .avatar:first-child {
		margin-left: 0;
	}

	.avatar:hover {
		transform: translateY(-2px);
		z-index: 10 !important;
	}
</style>
