<script lang="ts">
	import favicon from '$lib/assets/favicon.svg';
	import Sidebar from '$lib/components/Sidebar.svelte';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="shell">
	<Sidebar />
	<div class="content">
		{@render children()}
	</div>
</div>

<style>
	:global(body) {
		margin: 0;
	}

	.shell {
		min-height: 100vh;
	}

	.content {
		margin-left: 248px;
		min-width: 0;
	}

	@media (max-width: 860px) {
		.content {
			margin-left: 0;
		}
	}
</style>
