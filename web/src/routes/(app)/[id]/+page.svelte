<script lang="ts">
  import { enhance } from "$app/forms";
  import type { PageData, ActionData } from "./$types";

  export let data: PageData;
  export let form: ActionData;
</script>

<form action="?/invite" method="post" use:enhance>
  {#if form?.required}
    <p>All fields are required</p>
  {:else if form?.error}
    <p>{form.error}</p>
  {/if}
  <input type="email" name="email" id="email" placeholder="Email" />
  <select name="role" id="role">
    <option value="owner" selected>Manager</option>
  </select>

  <button type="submit">Invite</button>
</form>
