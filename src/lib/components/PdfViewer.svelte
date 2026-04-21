<script lang="ts">
	import { onMount } from 'svelte';

	type Props = {
		src: string;
		onSendSelection?: (text: string) => void;
	};

	let { src, onSendSelection }: Props = $props();

	let PDFViewer: any = $state(null);
	let hasSelection = $state(false);
	let activeDocId: string | null = null;
	let registry: any = null;
	let unsubscribe: (() => void) | null = null;

	onMount(() => {
		let disposed = false;

		(async () => {
			const mod = await import('@embedpdf/svelte-pdf-viewer');
			if (disposed) return;
			PDFViewer = mod.PDFViewer;
		})();

		return () => {
			disposed = true;
			if (unsubscribe) {
				unsubscribe();
				unsubscribe = null;
			}
		};
	});

	function handleReady(r: any) {
		registry = r;
		const selection = registry?.getPlugin('selection')?.provides();
		if (!selection?.onSelectionChange) return;
		unsubscribe = selection.onSelectionChange((event: any) => {
			activeDocId = event?.documentId ?? null;
			hasSelection = !!event?.selection;
		});
	}

	async function sendSelectionUp() {
		if (!registry || !activeDocId || !onSendSelection) return;
		const selection = registry.getPlugin('selection')?.provides();
		if (!selection) return;
		try {
			const task = selection.getSelectedText(activeDocId);
			const text: string[] = await task.toPromise();
			const joined = (text ?? []).join(' ').trim();
			if (joined) onSendSelection(joined);
		} catch (e) {
			console.error('Failed to retrieve selected text', e);
		}
	}
</script>

<div class="viewer">
	{#if PDFViewer}
		<PDFViewer
			config={{ src }}
			style="height: 96vh; width: 100%;"
			onready={handleReady}
		/>
		{#if hasSelection}
			<button class="send-selection" type="button" onclick={sendSelectionUp}>
				<span class="icon" aria-hidden="true">↗</span>
				Envoyer au chat
			</button>
		{/if}
	{:else}
		<div class="placeholder">Chargement du document…</div>
	{/if}
</div>

<style>
	.viewer {
		position: relative;
		border-radius: 12px;
		overflow: hidden;
		box-shadow: 0 8px 24px rgba(15, 23, 42, 0.18);
		background: #1e293b;
	}

	.placeholder {
		height: 96vh;
		display: flex;
		align-items: center;
		justify-content: center;
		color: #cbd5e1;
		font-family: 'Georgia', serif;
		font-style: italic;
	}

	.send-selection {
		position: absolute;
		bottom: 1rem;
		right: 1rem;
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0.55rem 0.9rem;
		background: #0f172a;
		color: #fff;
		border: 1px solid rgba(255, 255, 255, 0.1);
		border-radius: 999px;
		font: inherit;
		font-size: 0.82rem;
		font-weight: 500;
		cursor: pointer;
		box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
		backdrop-filter: blur(6px);
		z-index: 20;
		transition:
			transform 0.15s ease,
			background 0.15s ease;
	}

	.send-selection:hover {
		background: #1e293b;
		transform: translateY(-1px);
	}

	.send-selection .icon {
		font-size: 0.95rem;
		line-height: 1;
	}
</style>
