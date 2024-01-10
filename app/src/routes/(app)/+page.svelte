<script lang="ts">
	/* import type { PageData } from './$types';
    
    export let data: PageData; */

	import 'webrtc-adapter';

	let users: { id: string }[] = [];
	let id = '0';

	function log(data: any) {
		var time = new Date();

		console.log('[' + time.toLocaleTimeString() + '] ', data);
	}

	let username = 'Browns';

	function join() {
		const ws = new WebSocket('ws://localhost:6503', 'json');

		ws.onopen = function (event) {
			//console.log(event);
		};

		ws.onerror = function (error) {
			//console.log(error);
		};

		ws.onmessage = function (event) {
			const message = JSON.parse(event.data);

			switch (message.type) {
				case 'id':
					id = message.id;

					const payload = JSON.stringify({
						name: username,
						date: Date.now(),
						id: message.id,
						type: 'username'
					});

					log("Sending '" + message.type + "' message: " + payload);

					ws.send(payload);

					break;
				case 'userlist':
					users = message.users.filter((u: { id: string; }) => u.id !== id);

					console.log(users);
					break;

				default:
					break;
			}
		};
	}
</script>

<div class="p-5">
	<div class="text-xs text-gray-500 mb-5">
		<span>ID: {id}</span>
	</div>
	<input
		type="text"
		name="username"
		id="username"
		class="border rounded-md px-3 py-1"
		placeholder="Enter username"
		bind:value={username}
	/>

	<button on:click={join} class="bg-indigo-500 px-4 py-1 rounded-md text-white">Join</button>
</div>

<div class="">
	<ul>
		{#each users as user}
			<li>{user.id}</li>
		{/each}
	</ul>
</div>
