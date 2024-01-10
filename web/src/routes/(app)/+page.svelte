<script lang="ts">
  import { enhance } from "$app/forms";
  import type { PageData } from "./$types";

  export let data: PageData;
</script>

<form action="/signout" method="post" use:enhance>
  <button>
    <span class="material-symbols-rounded"> logout </span>
  </button>
</form>

<form action="/" method="post" class="p-2" use:enhance>
  <div class="">
    <label for="name">Name</label>
    <input type="text" name="name" id="name" placeholder="Cluster name" />
  </div>

  <button>Create</button>
</form>

<div class="px-7 py-2">
    <ul class="list-disc">
        {#each data.clusters as cluster}
          <li><a href={`/${cluster.id}`}>{cluster.name}</a></li>
        {/each}
      </ul>
</div>
