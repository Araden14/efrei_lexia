<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { FIELD_SLUGS, type PracticeField } from '$lib/data/documents';

	type NavItem = {
		label: string;
		kind?: 'field' | 'primary' | 'recherche';
		field?: PracticeField;
	};

	type NavGroup = {
		heading: string;
		items: NavItem[];
	};

	const groups: NavGroup[] = [
		{
			heading: 'Général',
			items: [
				{ label: 'Tableau de bord', kind: 'primary' },
				{ label: 'Tous les dossiers' },
				{ label: 'Équipe' },
				{ label: 'Agenda' }
			]
		},
		{
			heading: 'Pôles de compétence',
			items: [
				{ label: 'Corporate', kind: 'field', field: 'Corporate' },
				{ label: 'IP/IT', kind: 'field', field: 'IP/IT' },
				{ label: 'Contentieux', kind: 'field', field: 'Contentieux' },
				{ label: 'Conformité', kind: 'field', field: 'Conformité' },
				{ label: 'Support', kind: 'field', field: 'Support' }
			]
		},
		{
			heading: 'Outils',
			items: [
				{ label: 'Recherche', kind: 'recherche' },
				{ label: 'Modèles' },
				{ label: 'Facturation' }
			]
		}
	];

	const dotClass: Record<string, string> = {
		Corporate: 'dot-corporate',
		'IP/IT': 'dot-ipit',
		Contentieux: 'dot-contentieux',
		Conformité: 'dot-conformite',
		Support: 'dot-support'
	};

	function isActive(item: NavItem): boolean {
		const pathname = page.url?.pathname ?? '/';
		if (item.kind === 'primary') return pathname === '/';
		if (item.kind === 'recherche') return pathname.startsWith('/recherche');
		if (item.field)
			return pathname === `/poles/${FIELD_SLUGS[item.field]}`;
		return false;
	}
</script>

<aside class="sidebar" aria-label="Navigation principale">
	<header class="brand">
		<div class="mark" aria-hidden="true">L</div>
		<div class="wordmark">
			<span class="name">Lexia</span>
			<span class="tag">Portail Interne</span>
		</div>
	</header>

	<nav class="nav">
		{#each groups as group (group.heading)}
			<section class="group">
				<span class="heading">{group.heading}</span>
				<ul>
					{#each group.items as item (item.label)}
						<li>
							<a
								href={item.field ? resolve('/poles/[field]', { field: FIELD_SLUGS[item.field] }) : item.kind === 'recherche' ? resolve('/recherche') : resolve('/')}
								class:active={isActive(item)}
								class:field={item.kind === 'field'}
							>
								{#if item.kind === 'field'}
									<span class="swatch {dotClass[item.label] ?? ''}" aria-hidden="true"></span>
								{/if}
								<span class="label">{item.label}</span>
							</a>
						</li>
					{/each}
				</ul>
			</section>
		{/each}
	</nav>

	<footer class="me">
		<img
			src="https://i.pravatar.cc/80?img=47"
			alt=""
			aria-hidden="true"
			loading="lazy"
		/>
		<div class="me-text">
			<span class="me-name">Camille Arnaud</span>
			<span class="me-role">Associée · Corporate</span>
		</div>
	</footer>
</aside>

<style>
	.sidebar {
		position: fixed;
		top: 0;
		left: 0;
		width: 248px;
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		padding: 1.5rem 1.1rem;
		background: #0f172a;
		color: #cbd5e1;
		border-right: 1px solid rgba(255, 255, 255, 0.06);
		height: 100vh;
		max-height: 100vh;
		overflow: hidden;
		font-size: 0.88rem;
		box-sizing: border-box;
		z-index: 10;
	}

	.brand {
		flex: 0 0 auto;
		display: flex;
		align-items: center;
		gap: 0.7rem;
		padding-bottom: 1.1rem;
		border-bottom: 1px solid rgba(255, 255, 255, 0.06);
	}

	.mark {
		width: 36px;
		height: 36px;
		display: grid;
		place-items: center;
		font-family: 'Georgia', 'Times New Roman', serif;
		font-size: 1.15rem;
		font-weight: 700;
		color: #0f172a;
		background: #f8fafc;
		border-radius: 8px;
	}

	.wordmark {
		display: flex;
		flex-direction: column;
		line-height: 1.2;
	}

	.wordmark .name {
		font-family: 'Georgia', 'Times New Roman', serif;
		font-size: 1.1rem;
		font-weight: 600;
		color: #f8fafc;
		letter-spacing: -0.01em;
	}

	.wordmark .tag {
		font-size: 0.7rem;
		font-style: italic;
		color: #94a3b8;
		letter-spacing: 0.02em;
	}

	.nav {
		flex: 1 1 auto;
		min-height: 0;
		overflow-y: auto;
		display: flex;
		flex-direction: column;
		gap: 1.2rem;
		padding-right: 0.25rem;
	}

	.group {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.heading {
		font-size: 0.65rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.14em;
		color: #64748b;
		padding: 0 0.4rem;
	}

	.group ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
	}

	.group a {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		padding: 0.45rem 0.65rem;
		border-radius: 6px;
		color: #cbd5e1;
		text-decoration: none;
		transition: background 0.12s ease, color 0.12s ease;
	}

	.group a:hover {
		background: rgba(255, 255, 255, 0.04);
		color: #f8fafc;
	}

	.group a.active {
		background: rgba(248, 250, 252, 0.08);
		color: #f8fafc;
		box-shadow: inset 2px 0 0 #f8fafc;
	}

	.swatch {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: #475569;
	}

	.dot-corporate {
		background: #60a5fa;
	}
	.dot-ipit {
		background: #a78bfa;
	}
	.dot-contentieux {
		background: #f87171;
	}
	.dot-conformite {
		background: #34d399;
	}
	.dot-support {
		background: #94a3b8;
	}

	.me {
		flex: 0 0 auto;
		display: flex;
		align-items: center;
		gap: 0.6rem;
		padding: 0.7rem 0.5rem;
		border-top: 1px solid rgba(255, 255, 255, 0.06);
	}

	.me img {
		width: 34px;
		height: 34px;
		border-radius: 50%;
		object-fit: cover;
		box-shadow: 0 0 0 2px #0f172a, 0 0 0 3px rgba(248, 250, 252, 0.15);
	}

	.me-text {
		display: flex;
		flex-direction: column;
		line-height: 1.2;
	}

	.me-name {
		font-size: 0.85rem;
		font-weight: 600;
		color: #f8fafc;
	}

	.me-role {
		font-size: 0.72rem;
		color: #94a3b8;
	}
</style>
