import { fail, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { API_URL } from '$lib';

export const load = (async ({ fetch, cookies }) => {

    const token = cookies.get("token");

    try {
        const response = await fetch(`${API_URL}/cluster`, {
            method: "GET",
            headers: {
                'content-type': 'application/json',
                'authorization': `bearer ${token}`
            },
        });

        const clusters = await response.json();

        return { clusters }

    } catch (error) {
        console.log("Something went wrong")

        //return {}
    }

    //return {};
}) satisfies PageServerLoad;

export const actions = {
    default: async ({ request, cookies, fetch, locals }) => {
        const data = await request.formData();

        const name = data.get('name')?.toString();

        if (!name) {
            return fail(401, { required: true });
        }

        const token = cookies.get('token');

        const response = await fetch(`${API_URL}/cluster`, {
            method: "POST",
            headers: {
                'content-type': 'application/json',
                'authorization': `bearer ${token}`
            },
            body: JSON.stringify({ name })
        });

        if (response.ok) {

            const cluster = await response.json();

            //throw redirect(302, `/${cluster.id}`);
        } else {
            return fail(response.status, { error: response.text() })
        }
    }
}