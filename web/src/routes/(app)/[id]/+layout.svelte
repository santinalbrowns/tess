<script lang="ts">
  import { websocket } from "$lib";
  import { socket } from "$lib/store";
  import { onMount } from "svelte";
  import { page } from "$app/stores";

  onMount(() => {
    const ws = websocket();

    ws.onopen = (event) => {
      socket.set(ws);

      const message: RequestEvent = {
        type: "connect",
        params: {
          cluster_id: $page.params.id,
        },
      };

      ws.send(JSON.stringify(message));
    };

    ws.onmessage = (event) => {
      console.log(event.data);
    };

    ws.onclose = () => {
      console.log("Socket closed")
    }
  });
</script>

<!-- <aside class="sidebar">
  <nav>
    <menu>
      <a href="/">
        <span class="material-symbols-rounded"> hive </span>
      </a>
      <a href="/">
        <span class="material-symbols-rounded"> group </span>
      </a>
      <a href="/">
        <span class="material-symbols-rounded"> forum </span>
      </a>
    </menu>
    <menu>
      <a href="/">
        <span class="material-symbols-rounded"> inventory_2 </span>
      </a>
    </menu>
  </nav>
  <nav>
    <menu>
      <form action="/signout" method="post">
        <button>
          <span class="material-symbols-rounded"> logout </span>
        </button>
      </form>
      <a href="/">
        <span class="material-symbols-rounded"> settings </span>
      </a>
    </menu>
  </nav>
</aside> -->

<slot />

<style lang="postcss">
  .sidebar {
    @apply w-24 h-screen flex flex-col justify-between bg-white;
  }

  .sidebar nav {
    @apply divide-y w-full flex flex-col items-center px-5;
  }

  .sidebar nav menu {
    @apply w-full flex flex-col items-center py-3 space-y-1;
  }

  .sidebar nav menu a {
    @apply flex items-center justify-center w-14 h-12 rounded-lg text-gray-700;
  }
  .sidebar nav menu a:hover {
    @apply bg-gray-100;
  }

  .sidebar nav menu a:hover .material-symbols-rounded {
    font-variation-settings:
      "FILL" 0,
      "wght" 200,
      "GRAD" 200,
      "opsz" 40;
  }

  .material-symbols-rounded {
    font-variation-settings:
      "FILL" 0,
      "wght" 200,
      "GRAD" 200,
      "opsz" 40;
  }
</style>
