// See https://kit.svelte.dev/docs/types#app
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			user: {
				id: number,
				username?: string;
				email: string;
				color: string;
			}
		}
		// interface PageData {}
		// interface Platform {}
	}

	type RequestEventType = "connect";

	type RequestEvent = {
		type: RequestEventType;
		params: Record<string, string>;
	}

	type ResponseEventType = "connected";

	type ResponseEvent = {
		type: ResponseEventType;
		sucess: boolean;
		result: any;
	}
}

export {};
