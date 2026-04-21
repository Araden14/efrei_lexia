<script lang="ts">
	type Props = {
		text: string;
		title?: string;
	};

	let { text, title = 'Notes' }: Props = $props();
</script>

<aside class="panel" aria-label={title}>
	<header>
		<span class="eyebrow">Lexia</span>
		<h3>{title}</h3>
	</header>
	<div class="body">
		<p>{text}</p>
	</div>
</aside>

<style>
	.panel {
		display: flex;
		flex-direction: column;
		background: #fff;
		border: 1px solid #e2e8f0;
		border-radius: 12px;
		overflow: hidden;
		height: 100%;
		box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
	}

	header {
		padding: 0.9rem 1.1rem;
		border-bottom: 1px solid #e2e8f0;
		background: linear-gradient(180deg, #f8fafc 0%, #ffffff 100%);
	}

	.eyebrow {
		display: block;
		font-size: 0.65rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.12em;
		color: #64748b;
	}

	h3 {
		margin: 0.15rem 0 0;
		font-family: 'Georgia', 'Times New Roman', serif;
		font-style: italic;
		font-size: 1rem;
		font-weight: 500;
		color: #0f172a;
	}

	.body {
		flex: 1;
		padding: 1rem 1.1rem;
		overflow-y: auto;
	}

	.body p {
		margin: 0;
		font-family: 'Georgia', 'Times New Roman', serif;
		font-size: 0.92rem;
		line-height: 1.6;
		color: #334155;
		white-space: pre-wrap;
	}
</style>
