<script lang="ts">
	type Role = 'user' | 'assistant';
	type Message = { id: number; role: Role; text: string; pending?: boolean };

	type Props = {
		injected?: { text: string; v: number } | null;
		title?: string;
		assistantName?: string;
		locked?: boolean;
	};

	let {
		injected = null,
		title = 'Assistant Lexia',
		assistantName = 'Lexia',
		locked = false
	}: Props = $props();

	const WELCOME: Message = {
		id: 0,
		role: 'assistant',
		text: "Bonjour. Je peux commenter un extrait, reformuler une clause, ou suggérer des points de vigilance. Sélectionnez un passage du PDF puis cliquez sur « Envoyer au chat »."
	};

	let messages: Message[] = $state([WELCOME]);
	let input = $state('');
	let nextId = 1;
	let scrollEl: HTMLDivElement | undefined = $state();
	let lastInjectedV = -1;

	function scrollToBottom() {
		queueMicrotask(() => {
			if (scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight;
		});
	}

	async function send(text: string) {
		if (locked) return;
		const trimmed = text.trim();
		if (!trimmed) return;
		messages = [...messages, { id: nextId++, role: 'user', text: trimmed }];
		scrollToBottom();

		const pendingId = nextId++;
		messages = [
			...messages,
			{ id: pendingId, role: 'assistant', text: '', pending: true }
		];
		scrollToBottom();

		await new Promise((r) => setTimeout(r, 900 + Math.random() * 700));
		const reply = simulateReply(trimmed);
		messages = messages.map((m) =>
			m.id === pendingId ? { ...m, text: reply, pending: false } : m
		);
		scrollToBottom();
	}

	function simulateReply(text: string): string {
		if (text.length > 200) {
			return (
				"J'ai lu l'extrait. Trois éléments méritent attention : la qualification juridique de l'obligation, la portée temporelle de la clause, et l'articulation avec le droit commun. Souhaitez-vous une reformulation plus stricte ou une analyse des risques ?"
			);
		}
		if (/clause|contrat|article/i.test(text)) {
			return (
				"La clause citée appelle une vérification de compatibilité avec l'article 1171 du Code civil (clauses abusives) et, le cas échéant, avec la jurisprudence récente de la Cour de cassation. Voulez-vous que je propose une rédaction alternative ?"
			);
		}
		if (/risque|danger|exposition/i.test(text)) {
			return (
				"Le risque principal tient à l'imprécision des termes employés et à l'absence de plafond. Je recommande d'ajouter un seuil de déclenchement, une franchise, et une durée d'effet explicite."
			);
		}
		return (
			"Bien noté. Je peux approfondir l'analyse, proposer une reformulation, ou rechercher une jurisprudence pertinente — précisez la direction souhaitée."
		);
	}

	function onSubmit(e: SubmitEvent) {
		e.preventDefault();
		const value = input;
		input = '';
		send(value);
	}

	$effect(() => {
		if (injected && injected.v !== lastInjectedV) {
			lastInjectedV = injected.v;
			send(injected.text);
		}
	});
</script>

<section class="chat" class:chat--locked={locked} aria-label={title} aria-disabled={locked}>
	<header class="chat-head">
		<span class="chat-dot" aria-hidden="true"></span>
		<div class="chat-titles">
			<span class="chat-title">{title}</span>
			<span class="chat-sub">{assistantName} · simulation</span>
		</div>
	</header>

	<div class="chat-body" bind:this={scrollEl}>
		{#each messages as msg (msg.id)}
			<div class="msg msg--{msg.role}">
				{#if msg.role === 'assistant'}
					<span class="avatar" aria-hidden="true">L</span>
				{/if}
				<div class="bubble">
					{#if msg.pending}
						<span class="typing" aria-label="En cours de réponse">
							<span></span><span></span><span></span>
						</span>
					{:else}
						{msg.text}
					{/if}
				</div>
			</div>
		{/each}
	</div>

	<form class="chat-input" onsubmit={onSubmit}>
		<input
			type="text"
			bind:value={input}
			placeholder="Posez une question ou collez un extrait…"
			aria-label="Message"
		/>
		<button type="submit" disabled={locked || !input.trim()}>Envoyer</button>
	</form>

	{#if locked}
		<div class="lock-overlay" role="alert">
			<svg
				class="lock-icon"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="1.75"
				stroke-linecap="round"
				stroke-linejoin="round"
				aria-hidden="true"
			>
				<rect x="4" y="10" width="16" height="11" rx="2" />
				<path d="M8 10V7a4 4 0 1 1 8 0v3" />
				<circle cx="12" cy="15.5" r="1.2" fill="currentColor" stroke="none" />
			</svg>
			<p class="lock-title">Document critique</p>
			<p class="lock-sub">Impossible d'utiliser l'IA</p>
		</div>
	{/if}
</section>

<style>
	.chat {
		position: relative;
		display: flex;
		flex-direction: column;
		height: 96vh;
		background: #fff;
		border: 1px solid #e2e8f0;
		border-radius: 12px;
		overflow: hidden;
		box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
	}

	.lock-overlay {
		position: absolute;
		inset: 0;
		background: rgba(15, 23, 42, 0.82);
		backdrop-filter: blur(2px);
		color: #f8fafc;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		padding: 1.5rem;
		text-align: center;
		z-index: 5;
	}

	.lock-icon {
		width: 56px;
		height: 56px;
		color: #fca5a5;
		margin-bottom: 0.35rem;
	}

	.lock-title {
		margin: 0;
		font-family: 'Georgia', 'Times New Roman', serif;
		font-size: 1.15rem;
		font-weight: 600;
		letter-spacing: 0.01em;
	}

	.lock-sub {
		margin: 0;
		font-size: 0.85rem;
		color: #cbd5e1;
		font-style: italic;
	}

	.chat-head {
		flex: 0 0 auto;
		display: flex;
		align-items: center;
		gap: 0.65rem;
		padding: 0.85rem 1rem;
		border-bottom: 1px solid #e2e8f0;
		background: #f8fafc;
	}

	.chat-dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: #22c55e;
		box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.15);
	}

	.chat-titles {
		display: flex;
		flex-direction: column;
		line-height: 1.2;
	}

	.chat-title {
		font-family: 'Georgia', 'Times New Roman', serif;
		font-style: italic;
		font-size: 0.95rem;
		color: #0f172a;
	}

	.chat-sub {
		font-size: 0.7rem;
		color: #94a3b8;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}

	.chat-body {
		flex: 1 1 auto;
		min-height: 0;
		overflow-y: auto;
		padding: 1rem 1rem 1.25rem;
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
		background: #fff;
	}

	.msg {
		display: flex;
		gap: 0.55rem;
		align-items: flex-end;
		max-width: 88%;
	}

	.msg--assistant {
		align-self: flex-start;
	}

	.msg--user {
		align-self: flex-end;
		flex-direction: row-reverse;
	}

	.avatar {
		width: 26px;
		height: 26px;
		display: grid;
		place-items: center;
		border-radius: 50%;
		font-family: 'Georgia', 'Times New Roman', serif;
		font-size: 0.75rem;
		font-weight: 600;
		color: #f8fafc;
		background: #0f172a;
		flex-shrink: 0;
	}

	.bubble {
		padding: 0.6rem 0.85rem;
		border-radius: 12px;
		font-size: 0.88rem;
		line-height: 1.5;
		white-space: pre-wrap;
		word-break: break-word;
	}

	.msg--assistant .bubble {
		background: #f1f5f9;
		color: #0f172a;
		border-bottom-left-radius: 4px;
	}

	.msg--user .bubble {
		background: #0f172a;
		color: #f8fafc;
		border-bottom-right-radius: 4px;
	}

	.typing {
		display: inline-flex;
		gap: 4px;
		padding: 2px 0;
	}
	.typing span {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: #94a3b8;
		animation: bounce 1.1s infinite ease-in-out;
	}
	.typing span:nth-child(2) {
		animation-delay: 0.15s;
	}
	.typing span:nth-child(3) {
		animation-delay: 0.3s;
	}

	@keyframes bounce {
		0%, 80%, 100% {
			transform: translateY(0);
			opacity: 0.4;
		}
		40% {
			transform: translateY(-3px);
			opacity: 1;
		}
	}

	.chat-input {
		flex: 0 0 auto;
		display: flex;
		gap: 0.5rem;
		padding: 0.75rem;
		border-top: 1px solid #e2e8f0;
		background: #f8fafc;
	}

	.chat-input input {
		flex: 1;
		min-width: 0;
		padding: 0.55rem 0.75rem;
		border: 1px solid #e2e8f0;
		border-radius: 8px;
		font: inherit;
		font-size: 0.9rem;
		background: #fff;
		outline: none;
		transition: border-color 0.15s ease;
	}

	.chat-input input:focus {
		border-color: #0f172a;
	}

	.chat-input button {
		padding: 0.55rem 1rem;
		background: #0f172a;
		color: #f8fafc;
		border: none;
		border-radius: 8px;
		font: inherit;
		font-size: 0.85rem;
		font-weight: 500;
		cursor: pointer;
		transition: background 0.15s ease;
	}

	.chat-input button:hover:not(:disabled) {
		background: #1e293b;
	}

	.chat-input button:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
</style>
