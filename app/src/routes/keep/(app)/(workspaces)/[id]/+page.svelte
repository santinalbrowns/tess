<script lang="ts">
    import type { PageData } from './$types';
    
    export let data: PageData;
</script>


<div class="flex items-center space-x-2">
    <h1 class="text-skin-base text-xl">{data.workspace.name}</h1>
    <div class="bg-orange-400 invisible bg-opacity-10 px-2 flex py-1 rounded-md">
        <span class="text-xs text-orange-400">Owner</span>
    </div>
</div>

<ul class="mt-6 border-b border-gray-800 border-opacity-50 flex">
    <li>
        <a href="/" class="px-4 py-3 block text-sm text-skin-inverted border-b border-skin-accent">
            Projects
        </a>
    </li>
    <li>
        <a href="/" class="px-4 py-3 block text-sm text-skin-base">
            Members
        </a>
    </li>
</ul>

<div class="main">
    <div class="">Hello</div>
    <div>Hello</div>
    <div>Hello</div>
</div>

<style lang="postcss">
    .main {
        @apply text-skin-muted flex justify-between my-4
    }
</style>