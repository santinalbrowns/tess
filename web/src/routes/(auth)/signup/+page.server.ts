import { API_URL } from '$lib';
import { fail, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { socket } from '$lib/store';

export const load = (async () => {
    return {};
}) satisfies PageServerLoad;

export const actions = {
    default: async ({ request, fetch, cookies }) => {

        const data = await request.formData();

        const email = data.get('email')?.toString();
        const password = data.get('password')?.toString();

        if (!email || !password) {
            return fail(401, { required: true });
        }

        const response = await fetch(`${API_URL}/signup`, {
            method: "POST",
            headers: {
                'content-type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        })

        if (response.ok) {
            const body = await response.json();

            cookies.set('token', body.token, {
                path: '/',
                httpOnly: true,
                sameSite: 'strict',
                maxAge: 60 * 60 * 24 * 30, // set cookie to expire after a month
            });

            // redirect the user
            throw redirect(302, '/')
        }

        return fail(401, { error: await response.text() });

    }
}