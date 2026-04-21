<script lang="ts">
	import { SvelteSet } from 'svelte/reactivity';
	import { sources, sourceById, type Source } from '$lib/data/sources';
	import type { PracticeField } from '$lib/data/documents';

	const PLACEHOLDER =
		"Un responsable de traitement peut-il transférer des données RH à un sous-traitant américain depuis la décision Schrems II et le Data Privacy Framework ?";

	const PRESELECTED = ['cnil', 'eur-lex', 'legifrance', 'judilibre'];

	let query = $state(
		"Un responsable de traitement peut-il transférer des données RH à un sous-traitant américain depuis la décision Schrems II et le Data Privacy Framework ?"
	);
	let selected = new SvelteSet<string>(PRESELECTED);
	let phase = $state<'idle' | 'loading' | 'results'>('idle');
	let stepIndex = $state(-1);
	let stepsList: string[] = $state([]);
	let results: AnswerSection[] = $state([]);
	let citations: Citation[] = $state([]);

	type AnswerToken = { kind: 'text'; text: string } | { kind: 'cite'; n: number };

	type AnswerSection = {
		heading: string;
		paragraphs: AnswerToken[][];
	};

	function tokenize(input: string): AnswerToken[] {
		const out: AnswerToken[] = [];
		const re = /\[(\d+)\]/g;
		let last = 0;
		let m: RegExpExecArray | null;
		while ((m = re.exec(input)) !== null) {
			if (m.index > last) out.push({ kind: 'text', text: input.slice(last, m.index) });
			out.push({ kind: 'cite', n: parseInt(m[1], 10) });
			last = re.lastIndex;
		}
		if (last < input.length) out.push({ kind: 'text', text: input.slice(last) });
		return out;
	}

	type Citation = {
		n: number;
		sourceId: string;
		title: string;
		reference: string;
		date: string;
	};

	const poleBuckets: { pole: PracticeField; items: Source[] }[] = [
		'Corporate',
		'IP/IT',
		'Contentieux',
		'Conformité',
		'Support'
	].map((pole) => ({
		pole: pole as PracticeField,
		items: sources.filter((s) => s.kind === 'pole' && s.poles.includes(pole as PracticeField))
	}));

	const primary = sources.filter((s) => s.kind === 'primary');

	function toggle(id: string) {
		if (selected.has(id)) selected.delete(id);
		else selected.add(id);
	}

	function selectAllPrimary() {
		for (const s of primary) selected.add(s.id);
	}

	function clearAll() {
		selected.clear();
	}

	async function runSearch() {
		if (!query.trim() || selected.size === 0) return;
		phase = 'loading';
		results = [];
		citations = [];

		const selectedSources = Array.from(selected)
			.map((id) => sourceById(id))
			.filter((s): s is Source => !!s);

		const steps: string[] = [];
		for (const src of selectedSources) {
			steps.push(`Interrogation de ${src.shortName}`);
			steps.push(`Extraction ${src.shortName}`);
		}
		steps.push('Synthèse des résultats');
		steps.push('Vérification des références');

		stepsList = steps;
		stepIndex = -1;

		const interval = 1400;
		const minDurationMs = 6000;
		const started = Date.now();

		for (let i = 0; i < steps.length; i++) {
			stepIndex = i;
			await new Promise((r) => setTimeout(r, interval));
		}
		stepIndex = steps.length;

		const elapsed = Date.now() - started;
		if (elapsed < minDurationMs) {
			await new Promise((r) => setTimeout(r, minDurationMs - elapsed));
		}

		const synth = synthesize(query, selectedSources);
		results = synth.sections.map((s) => ({
			heading: s.heading,
			paragraphs: s.paragraphs.map((p) => tokenize(p as unknown as string))
		}));
		citations = synth.citations;
		phase = 'results';
	}

	type RawSection = { heading: string; paragraphs: string[] };

	function synthesize(
		q: string,
		srcs: Source[]
	): { sections: RawSection[]; citations: Citation[] } {
		const pick = (id: string) => srcs.find((s) => s.id === id);

		const cnil = pick('cnil');
		const eurlex = pick('eur-lex');
		const legi = pick('legifrance');
		const judi = pick('judilibre');
		const afa = pick('afa');
		const tracfin = pick('tracfin');
		const amf = pick('amf');
		const bofip = pick('bofip');

		const topic = detectTopic(q);

		if (topic === 'data-transfer') {
			const cits: Citation[] = [];
			const add = (sourceId: string, title: string, reference: string, date: string) => {
				cits.push({ n: cits.length + 1, sourceId, title, reference, date });
				return cits.length;
			};

			const schrems = eurlex
				? add('eur-lex', 'CJUE, Data Protection Commissioner c. Facebook Ireland et Schrems', 'C-311/18', '16 juillet 2020')
				: null;
			const dpf = eurlex
				? add(
						'eur-lex',
						'Décision d\'exécution (UE) 2023/1795 de la Commission relative à l\'adéquation du Data Privacy Framework',
						'2023/1795',
						'10 juillet 2023'
					)
				: null;
			const rgpd = legi
				? add(
						'legifrance',
						'Règlement (UE) 2016/679 (RGPD) — article 44 et suivants sur les transferts hors UE',
						'Version consolidée',
						'mise à jour avril 2026'
					)
				: null;
			const scc = cnil
				? add(
						'cnil',
						'Clauses contractuelles types (CCT) de la Commission européenne — guide pratique CNIL',
						'Recommandation CNIL 2024-03',
						'12 mars 2024'
					)
				: null;
			const tia = cnil
				? add(
						'cnil',
						'Transfer Impact Assessment — méthodologie et exemple de grille',
						'Fiche pratique CNIL',
						'septembre 2024'
					)
				: null;
			const criteo = cnil
				? add(
						'cnil',
						'Délibération de la formation restreinte prononçant une sanction à l\'encontre de la société CRITEO',
						'SAN-2025-004',
						'28 février 2025'
					)
				: null;
			const ce = judi
				? add(
						'judilibre',
						'Conseil d\'État, 10e et 9e chambres réunies — refus de suspension du transfert de données de santé',
						'n° 487459',
						'22 janvier 2025'
					)
				: null;

			const sections: RawSection[] = [
				{
					heading: 'État du droit — cadre applicable',
					paragraphs: [
						`Un transfert de données RH vers un prestataire établi aux États-Unis relève du chapitre V du RGPD${rgpd ? ` [${rgpd}]` : ''}. Un tel transfert n'est licite que s'il repose sur (i) une décision d'adéquation, (ii) des garanties appropriées (CCT, BCR, certification), ou (iii) une dérogation de l'article 49 à titre exceptionnel.`,
						`Depuis l'arrêt Schrems II${schrems ? ` [${schrems}]` : ''}, la CJUE exige une analyse concrète du niveau de protection offert par le droit du pays tiers, y compris au regard des programmes de surveillance étatique (FISA 702, Executive Order 12333). Le seul recours aux CCT sans mesures supplémentaires est insuffisant.`
					]
				},
				{
					heading: 'Derniers développements — DPF et pratique récente',
					paragraphs: [
						`La décision d'adéquation UE-États-Unis${dpf ? ` [${dpf}]` : ''} rétablit une base autonome de transfert vers les entités américaines certifiées au titre du Data Privacy Framework. L'outil *Data Privacy Framework List* permet de vérifier l'inscription effective du destinataire avant chaque transfert.`,
						`À défaut de certification DPF, le transfert demeure possible sur le fondement des clauses contractuelles types de juin 2021, sous réserve de la réalisation d'un Transfer Impact Assessment${tia ? ` [${tia}]` : ''} documentant les mesures techniques et organisationnelles complémentaires (chiffrement de bout en bout, pseudonymisation, clauses de transparence sur les demandes d'accès).`,
						`La CNIL a, dans sa décision${criteo ? ` [${criteo}]` : ''}, rappelé que l'insuffisance du TIA et l'absence de documentation des mesures supplémentaires constituent des manquements autonomes à l'article 46 RGPD, sanctionnés indépendamment de l'existence d'une fuite de données.`,
						`Le Conseil d'État${ce ? ` [${ce}]` : ''} a par ailleurs refusé de suspendre un transfert de données de santé hébergées aux États-Unis, considérant qu'en l'état des garanties contractuelles et techniques fournies, la condition d'urgence n'était pas satisfaite — solution transposable avec prudence en matière RH.`
					]
				},
				{
					heading: 'Recommandations pratiques',
					paragraphs: [
						`Avant tout transfert RH vers les États-Unis : (1) vérifier la certification DPF du destinataire et son périmètre (données RH incluses) ; (2) à défaut, conclure les CCT adéquates (module selon la qualification RT/ST) et mener un TIA${scc ? ` [${scc}]` : ''} ; (3) informer les salariés via la mention d'information RGPD spécifique aux transferts et actualiser le registre des activités de traitement.`,
						`Les mesures supplémentaires recommandées portent principalement sur le chiffrement (clés conservées dans l'UE), la minimisation (agrégation, suppression des identifiants directs pour l'analytics RH), et les engagements contractuels de transparence en cas de demande d'accès des autorités américaines.`,
						`Une revue annuelle du TIA et du statut DPF du destinataire est recommandée, la Commission européenne ayant prévu un mécanisme de revue périodique de l'adéquation.`
					]
				}
			];

			return { sections, citations: cits };
		}

		if (topic === 'sapin-ii') {
			const cits: Citation[] = [];
			const add = (id: string, title: string, reference: string, date: string) => {
				cits.push({ n: cits.length + 1, sourceId: id, title, reference, date });
				return cits.length;
			};

			const loi = legi
				? add('legifrance', 'Loi n° 2016-1691 du 9 décembre 2016 (Sapin II), article 17', 'Version consolidée', 'mise à jour 2026')
				: null;
			const recAfa = afa
				? add(
						'afa',
						'Recommandations de l\'Agence française anticorruption',
						'Version refondue',
						'janvier 2025'
					)
				: null;
			const cartoAfa = afa
				? add('afa', 'Guide pratique — Cartographie des risques de corruption', 'Guide AFA', 'septembre 2024')
				: null;
			const tracfinLcb = tracfin
				? add(
						'tracfin',
						'Lignes directrices sectorielles — obligations de vigilance LCB-FT',
						'Note TRACFIN',
						'avril 2025'
					)
				: null;

			const sections: RawSection[] = [
				{
					heading: 'Obligations issues de l\'article 17 Sapin II',
					paragraphs: [
						`Toute société d'au moins 500 salariés et réalisant un chiffre d'affaires supérieur à 100 M€ est assujettie aux huit piliers de l'article 17 de la loi Sapin II${loi ? ` [${loi}]` : ''}, au premier rang desquels figure la cartographie des risques de corruption.`
					]
				},
				{
					heading: 'Attentes de l\'AFA',
					paragraphs: [
						`Les recommandations refondues de l'AFA${recAfa ? ` [${recAfa}]` : ''} détaillent la méthodologie attendue : identification, analyse, hiérarchisation, traitement et revue périodique. La cartographie doit être datée, signée, et traçable dans les versions successives.`,
						`Le guide dédié${cartoAfa ? ` [${cartoAfa}]` : ''} insiste sur la granularité par processus métier et géographie, et sur l'articulation avec les dispositifs LCB-FT${tracfinLcb ? ` [${tracfinLcb}]` : ''} lorsque la société est également assujettie.`
					]
				},
				{
					heading: 'Recommandations pratiques',
					paragraphs: [
						`Documenter la méthodologie (ateliers, entretiens, sources externes), conserver les versions antérieures, et associer formellement la direction générale à la validation. En cas de contrôle, l'AFA examine d'abord la traçabilité avant le contenu matériel de la cartographie.`
					]
				}
			];

			return { sections, citations: cits };
		}

		const cits: Citation[] = [];
		const add = (id: string, title: string, reference: string, date: string) => {
			cits.push({ n: cits.length + 1, sourceId: id, title, reference, date });
			return cits.length;
		};
		const refs: number[] = [];
		if (legi) refs.push(add('legifrance', 'Texte consolidé — recherche thématique', 'Légifrance', 'consultation du jour'));
		if (eurlex) refs.push(add('eur-lex', 'Directive ou règlement UE pertinent', 'Base EUR-Lex', 'dernière version'));
		if (judi) refs.push(add('judilibre', 'Décisions de la Cour de cassation et du Conseil d\'État', 'Judilibre', 'mois en cours'));
		if (amf) refs.push(add('amf', 'Position ou recommandation AMF', 'Doctrine AMF', '2025'));
		if (bofip) refs.push(add('bofip', 'Doctrine fiscale applicable', 'BOFiP-Impôts', 'à jour'));

		const sections: RawSection[] = [
			{
				heading: 'Synthèse préliminaire',
				paragraphs: [
					`Sur la question : « ${q} », les sources interrogées font ressortir plusieurs axes de réponse dont la portée varie selon le contexte factuel précis. La recherche ci-dessous consolide les textes, la doctrine régulatrice et la jurisprudence disponibles.`
				]
			},
			{
				heading: 'Éléments retenus',
				paragraphs: [
					`Les textes applicables${refs[0] ? ` [${refs[0]}]` : ''} posent un cadre général qu'il conviendra de confronter aux particularités du dossier. Les orientations européennes${refs[1] ? ` [${refs[1]}]` : ''} complètent utilement l'analyse.`,
					`La jurisprudence récente${refs[2] ? ` [${refs[2]}]` : ''} apporte des précisions sur l'articulation de ces principes en contentieux. Les positions régulatrices${refs[3] ? ` [${refs[3]}]` : ''} ${refs[4] ? `et la doctrine fiscale [${refs[4]}] ` : ''}viennent préciser l'application sectorielle.`
				]
			},
			{
				heading: 'Recommandations pratiques',
				paragraphs: [
					`Il est recommandé de qualifier précisément la situation factuelle, de rattacher chaque élément aux textes cités, et de documenter la démarche d'analyse. Une revue périodique est conseillée, les sources évoluant régulièrement.`
				]
			}
		];

		return { sections, citations: cits };
	}

	function detectTopic(q: string): 'data-transfer' | 'sapin-ii' | 'generic' {
		const lower = q.toLowerCase();
		if (
			lower.includes('schrems') ||
			lower.includes('transfert') ||
			lower.includes('privacy framework') ||
			lower.includes('dpf') ||
			(lower.includes('rgpd') && (lower.includes('états-unis') || lower.includes('etats-unis')))
		)
			return 'data-transfer';
		if (lower.includes('sapin') || lower.includes('corruption') || lower.includes('cartographie'))
			return 'sapin-ii';
		return 'generic';
	}

	function onKey(e: KeyboardEvent) {
		if (e.key === 'Enter') {
			e.preventDefault();
			runSearch();
		}
	}

	function reset() {
		phase = 'idle';
		results = [];
		citations = [];
	}
</script>

<svelte:head>
	<title>Veille juridique — Lexia</title>
</svelte:head>

<main class="page">
	<header class="hero">
		<p class="eyebrow">Lexia · Veille juridique</p>
		<h1>Recherche multi-sources</h1>
		<p class="lede">
			Sélectionnez les sources pertinentes, posez votre question — la requête est reformulée
			automatiquement selon les sources interrogées.
		</p>
	</header>

	<section class="search-block">
		<div class="search-bar">
			<span class="search-icon" aria-hidden="true">⌕</span>
			<input
				type="text"
				placeholder={PLACEHOLDER}
				bind:value={query}
				onkeydown={onKey}
				aria-label="Question juridique"
				disabled={phase === 'loading'}
			/>
			<button
				type="button"
				class="go"
				onclick={runSearch}
				disabled={phase === 'loading' || selected.size === 0}
			>
				{phase === 'loading' ? 'Recherche…' : 'Rechercher'}
			</button>
		</div>
		<p class="hint">
			{selected.size} source{selected.size > 1 ? 's' : ''} sélectionnée{selected.size > 1 ? 's' : ''}
			· Entrée pour lancer la recherche
		</p>
	</section>

	{#if phase === 'idle'}
	<section class="sources-block">
		<header class="sources-head">
			<h2>Sources</h2>
			<div class="actions">
				<button type="button" onclick={selectAllPrimary}>Sélectionner les sources primaires</button>
				<button type="button" onclick={clearAll} class="ghost">Tout désélectionner</button>
			</div>
		</header>

		<div class="sources-grid">
			<div class="sources-group">
				<h3>Sources primaires</h3>
				<ul>
					{#each primary as src (src.id)}
						<li>
							<label class:checked={selected.has(src.id)}>
								<input
									type="checkbox"
									checked={selected.has(src.id)}
									onchange={() => toggle(src.id)}
								/>
								<span class="src-name">{src.shortName}</span>
								<span class="src-desc">{src.description}</span>
							</label>
						</li>
					{/each}
				</ul>
			</div>

			{#each poleBuckets as bucket (bucket.pole)}
				{#if bucket.items.length > 0}
					<div class="sources-group">
						<h3>Pôle {bucket.pole}</h3>
						<ul>
							{#each bucket.items as src (src.id)}
								<li>
									<label class:checked={selected.has(src.id)}>
										<input
											type="checkbox"
											checked={selected.has(src.id)}
											onchange={() => toggle(src.id)}
										/>
										<span class="src-name">{src.shortName}</span>
										<span class="src-desc">{src.description}</span>
									</label>
								</li>
							{/each}
						</ul>
					</div>
				{/if}
			{/each}
		</div>
	</section>
	{/if}

	{#if phase === 'loading'}
		<section class="loading" aria-live="polite">
			<ol class="steps">
				{#each stepsList as step, i (i)}
					{@const state = i < stepIndex ? 'done' : i === stepIndex ? 'active' : 'pending'}
					<li class="step step--{state}">
						<span class="step-marker" aria-hidden="true">
							{#if state === 'done'}✓{:else if state === 'active'}<span class="dot"></span>{:else}{i + 1}{/if}
						</span>
						<span class="step-label">{step}</span>
						{#if i < stepsList.length - 1}
							<span class="step-arrow" aria-hidden="true">→</span>
						{/if}
					</li>
				{/each}
			</ol>
		</section>
	{/if}

	{#if phase === 'results'}
		<section class="results" aria-live="polite">
			<header class="results-head">
				<h2>Résultats de la recherche</h2>
				<button type="button" class="ghost" onclick={reset}>Nouvelle recherche</button>
			</header>

			<article class="answer">
				{#each results as section (section.heading)}
					<section class="answer-section">
						<h3>{section.heading}</h3>
						{#each section.paragraphs as tokens, i (i)}
							<p>
								{#each tokens as tok, j (j)}
									{#if tok.kind === 'text'}{tok.text}{:else}<sup class="cite">[{tok.n}]</sup>{/if}
								{/each}
							</p>
						{/each}
					</section>
				{/each}
			</article>

			{#if citations.length > 0}
				<footer class="citations">
					<h3>Sources consultées</h3>
					<ol>
						{#each citations as cit (cit.n)}
							{@const src = sourceById(cit.sourceId)}
							<li>
								<span class="cit-num">[{cit.n}]</span>
								<div class="cit-body">
									<span class="cit-title">{cit.title}</span>
									<span class="cit-meta">
										{src?.name ?? cit.sourceId} · {cit.reference} · {cit.date}
									</span>
								</div>
							</li>
						{/each}
					</ol>
				</footer>
			{/if}
		</section>
	{/if}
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
		display: flex;
		flex-direction: column;
		gap: 2rem;
	}

	.hero h1 {
		margin: 0.35rem 0 0.75rem;
		font-size: clamp(1.75rem, 3.5vw, 2.25rem);
		font-weight: 700;
		letter-spacing: -0.02em;
	}

	.eyebrow {
		margin: 0;
		font-size: 0.75rem;
		font-weight: 600;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: #64748b;
	}

	.lede {
		margin: 0;
		max-width: 60ch;
		color: #475569;
		line-height: 1.55;
	}

	.search-block {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
	}

	.search-bar {
		display: flex;
		align-items: center;
		background: #fff;
		border: 1px solid #e2e8f0;
		border-radius: 14px;
		padding: 0.55rem 0.55rem 0.55rem 1rem;
		box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05);
		gap: 0.5rem;
		transition: border-color 0.15s ease, box-shadow 0.15s ease;
	}

	.search-bar:focus-within {
		border-color: #0f172a;
		box-shadow: 0 6px 20px rgba(15, 23, 42, 0.1);
	}

	.search-icon {
		font-size: 1.25rem;
		color: #94a3b8;
	}

	.search-bar input {
		flex: 1;
		min-width: 0;
		border: none;
		outline: none;
		font: inherit;
		font-size: 1rem;
		padding: 0.55rem 0;
		background: transparent;
		color: #0f172a;
	}

	.search-bar input::placeholder {
		color: #94a3b8;
		font-style: italic;
	}

	.go {
		padding: 0.6rem 1.1rem;
		background: #0f172a;
		color: #f8fafc;
		border: none;
		border-radius: 10px;
		font: inherit;
		font-weight: 500;
		cursor: pointer;
		transition: background 0.15s ease;
	}

	.go:hover:not(:disabled) {
		background: #1e293b;
	}

	.go:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.hint {
		margin: 0;
		padding-left: 0.25rem;
		font-size: 0.78rem;
		color: #64748b;
	}

	.sources-block {
		background: #fff;
		border: 1px solid #e2e8f0;
		border-radius: 14px;
		padding: 1.25rem 1.4rem;
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.sources-head {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
		flex-wrap: wrap;
	}

	.sources-head h2 {
		margin: 0;
		font-size: 1.05rem;
		font-weight: 600;
	}

	.actions {
		display: inline-flex;
		gap: 0.5rem;
	}

	.actions button {
		appearance: none;
		padding: 0.4rem 0.75rem;
		background: #0f172a;
		color: #f8fafc;
		border: 1px solid #0f172a;
		border-radius: 8px;
		font: inherit;
		font-size: 0.78rem;
		cursor: pointer;
		transition: background 0.12s ease, color 0.12s ease;
	}

	.actions button.ghost {
		background: transparent;
		color: #475569;
		border-color: #cbd5e1;
	}

	.actions button.ghost:hover {
		background: #f1f5f9;
	}

	.sources-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
		gap: 1.25rem;
	}

	.sources-group h3 {
		margin: 0 0 0.5rem;
		font-size: 0.72rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: #64748b;
	}

	.sources-group ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	.sources-group label {
		display: grid;
		grid-template-columns: 18px 1fr;
		grid-template-rows: auto auto;
		column-gap: 0.6rem;
		align-items: start;
		padding: 0.5rem 0.7rem;
		border-radius: 8px;
		border: 1px solid transparent;
		cursor: pointer;
		transition: background 0.12s ease, border-color 0.12s ease;
	}

	.sources-group label:hover {
		background: #f8fafc;
	}

	.sources-group label.checked {
		background: #eff6ff;
		border-color: #bfdbfe;
	}

	.sources-group input {
		grid-row: 1 / span 2;
		margin-top: 2px;
		accent-color: #0f172a;
	}

	.src-name {
		font-size: 0.9rem;
		font-weight: 600;
		color: #0f172a;
	}

	.src-desc {
		font-size: 0.78rem;
		color: #64748b;
		line-height: 1.4;
	}

	.loading {
		padding: 1.25rem 1.4rem;
		background: #0f172a;
		color: #cbd5e1;
		border-radius: 14px;
	}

	.steps {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.35rem 0.5rem;
	}

	.step {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.82rem;
		transition: color 0.25s ease, opacity 0.25s ease;
	}

	.step-marker {
		display: inline-grid;
		place-items: center;
		width: 22px;
		height: 22px;
		border-radius: 50%;
		border: 1px solid rgba(248, 250, 252, 0.25);
		font-size: 0.72rem;
		font-variant-numeric: tabular-nums;
		flex-shrink: 0;
	}

	.step-label {
		font-family: 'Georgia', 'Times New Roman', serif;
		font-style: italic;
		letter-spacing: 0.005em;
	}

	.step-arrow {
		color: rgba(203, 213, 225, 0.35);
		font-size: 0.9rem;
		padding-left: 0.15rem;
	}

	.step--pending {
		color: rgba(203, 213, 225, 0.45);
	}
	.step--pending .step-marker {
		border-color: rgba(248, 250, 252, 0.15);
		color: rgba(203, 213, 225, 0.55);
	}

	.step--done {
		color: #94a3b8;
	}
	.step--done .step-marker {
		background: rgba(52, 211, 153, 0.15);
		border-color: rgba(52, 211, 153, 0.5);
		color: #34d399;
	}

	.step--active {
		color: #f8fafc;
	}
	.step--active .step-marker {
		border-color: #f8fafc;
		background: rgba(248, 250, 252, 0.08);
	}
	.step--active .dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: #f8fafc;
		animation: pulse 1s ease-in-out infinite;
	}

	@keyframes pulse {
		0%, 100% { opacity: 1; transform: scale(1); }
		50% { opacity: 0.5; transform: scale(0.75); }
	}

	.results {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
		background: #fff;
		border: 1px solid #e2e8f0;
		border-radius: 14px;
		padding: 1.5rem 1.75rem;
	}

	.results-head {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.results-head h2 {
		margin: 0;
		font-size: 1.15rem;
		font-weight: 600;
	}

	.results-head button {
		appearance: none;
		padding: 0.4rem 0.75rem;
		background: transparent;
		color: #475569;
		border: 1px solid #cbd5e1;
		border-radius: 8px;
		font: inherit;
		font-size: 0.78rem;
		cursor: pointer;
	}

	.results-head button:hover {
		background: #f1f5f9;
	}

	.answer {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}

	.answer-section h3 {
		margin: 0 0 0.5rem;
		font-family: 'Georgia', 'Times New Roman', serif;
		font-size: 1.05rem;
		font-weight: 500;
		font-style: italic;
		color: #0f172a;
	}

	.answer-section p {
		margin: 0 0 0.75rem;
		font-size: 0.95rem;
		line-height: 1.65;
		color: #1e293b;
	}

	.answer-section .cite {
		font-size: 0.7em;
		color: #1d4ed8;
		padding-left: 0.1em;
	}

	.citations {
		border-top: 1px solid #e2e8f0;
		padding-top: 1.25rem;
	}

	.citations h3 {
		margin: 0 0 0.75rem;
		font-size: 0.72rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: #64748b;
	}

	.citations ol {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.citations li {
		display: grid;
		grid-template-columns: 2.5rem 1fr;
		gap: 0.5rem;
		font-size: 0.85rem;
	}

	.cit-num {
		color: #1d4ed8;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}

	.cit-body {
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
	}

	.cit-title {
		color: #0f172a;
		font-weight: 500;
	}

	.cit-meta {
		color: #64748b;
		font-size: 0.78rem;
	}
</style>
