<script lang="ts">
	import Teams from '$lib/components/teams.svelte';
	import { connected, offline } from '$lib/store';
	import type { LayoutData } from './$types';

	export let data: LayoutData;
</script>


<aside class="w-64 bg-skin-muted h-screen px-5 pb-3 space-y-4 fixed top-0 left-0">
	<div data-tauri-drag-region class="h-5 w-full" />

	<div class="flex items-center justify-between">
		<!-- Active workspace -->
		<div class="flex items-center space-x-2">
			<div
				class:!bg-yellow-500={$offline}
				class="w-6 h-6 flex justify-center items-center text-gray-200 text-sm bg-sky-600 rounded-full"
			>
				{#if !$offline}
					<span>C</span>
				{:else}
					<span class="material-symbols-rounded !text-sm text-black"
						>signal_wifi_statusbar_not_connected</span
					>
				{/if}
			</div>
			<div class="text-sm h-10 flex flex-col justify-center dark:text-gray-200">
				<span>Community</span>
				{#if $offline}
					<div class="flex items-center space-x-1 text-xs">
						<div class="w-2 h-2 bg-sky-600 rounded-full" id="wifi-icon" />
						<span class="text-xs text-slate-500">waiting for network</span>
					</div>
				{:else if !$connected}
					<div class="flex items-center space-x-1 text-xs">
						<div class="w-2 h-2 bg-sky-600 rounded-full" id="wifi-icon" />
						<span class="text-xs text-slate-500">Connecting...</span>
					</div>
				{/if}
			</div>
		</div>

		<!-- Dropdown button-->
		<button class="hidden items-center justify-center rounded-md bg-gray-200">
			<span class="material-symbols-rounded">expand_more</span>
		</button>
	</div>

	<Teams workspaces={data.workspaces} title="Workspaces" />
</aside>

<div class="ml-64 p-6">
	<slot/>
</div>

<style lang="postcss">
	.material-symbols-rounded {
		font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 40;
	}
</style>