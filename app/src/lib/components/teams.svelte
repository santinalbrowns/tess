<script context="module">
	// retain module scoped expansion state for each tree node
	const _expansionState = {
		/* treeNodeId: expanded <boolean> */
	};
</script>

<script lang="ts">
	import { slide } from 'svelte/transition';

	export let title: string;
	export let workspaces: Array<Workspace>;

	// @ts-ignore
	let expanded = _expansionState[title] || true;

	const toggleExpansion = () => {
		// @ts-ignore
		expanded = _expansionState[title] = !expanded;
	};
	$: arrowDown = expanded;
</script>

<ul>
	<li>
		<div class=" text-sm group/item">
			<button
				on:click={toggleExpansion}
				class="flex items-center justify-between relative w-full py-1"
			>
				<div class="flex items-center space-x-2 text-skin-muted">
					<span>{title}</span>
				</div>

				<button class="flex justify-center items-center rounded-md text-gray-500">
					<span class:arrowDown class="material-symbols-rounded !text-xl transition-all arrow"> expand_more </span>
				</button>
			</button>
			{#if expanded}
				<ul class="py-3 space-y-2" transition:slide>
					{#each workspaces as team}
						<li class="pl-7 flex items-center py-2 rounded-md bg-skin-button-accent-hover text-skin-inverted">
							<a href={`/${team.id}`}>
								<span>{team.name}</span>
							</a>
						</li>
					{/each}

					<li class="pl-7 flex items-center py-2">
						<a href="/" class="flex items-center space-x-2 text-skin-base hover:text-skin-inverted">
							<span class="material-symbols-rounded">add</span>
							<span>New Workspace</span>
						</a>
					</li>
				</ul>
			{/if}
		</div>
	</li>
</ul>

<style lang="postcss">
	.arrow {
		cursor: pointer;
		display: inline-block;
		transition: transform 200ms;
	}
	.arrowDown {
		transform: rotate(-180deg);
	}

	.material-symbols-rounded {
		font-variation-settings: 'FILL' 0, 'wght' 300, 'GRAD' 0, 'opsz' 24;

		@apply text-lg;
	}
</style>
