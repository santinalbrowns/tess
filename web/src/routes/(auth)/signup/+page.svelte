<script lang="ts">
  import { enhance } from "$app/forms";
  import type { ActionData } from "./$types";

  export let form: ActionData;
</script>

{#if form?.required}
  <span>Required fields</span>
{/if}

{#if form?.error}
  <span>{form.error}</span>
{/if}

<form use:enhance method="post" action="/signup">
  <div class="">
    <label for="email">Email</label>
    <input
      type="email"
      aria-describedby="email-validation"
      name="email"
      value="asantikuseka@gmail.com"
      id="email"
      placeholder="enter email..."
    />
  </div>

  <div class="">
    <label for="password">Password</label>
    <input
      type="password"
      name="password"
      id="password"
      value="pass1234"
      placeholder="enter password..."
    />
  </div>

  <button type="submit">Sign up</button>
</form>
