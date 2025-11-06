import { API_URL } from '$lib';
import { fail } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load = (async () => {
    return {};
}) satisfies PageServerLoad;

export const actions = {
    invite: async ({ request, cookies, params, fetch }) => {
        const data = await request.formData();

        const email = data.get('email')?.toString();
        const role = data.get('role')?.toString();

        if (!email || !role) {
            return fail(401, { required: true });
        }

        const token = cookies.get('token');

        const response = await fetch(`${API_URL}/invite`, {
            method: "POST",
            headers: {
                'content-type': 'application/json',
                'authorization': `bearer ${token}`
            },
            body: JSON.stringify({ email: email, role: role, id: params.id })
        });

        if (response.ok) {

            const invite = await response.json();

            console.log(invite)

            //throw redirect(302, `/${cluster.id}`);
        } else {
            return fail(response.status, { error: response.text() })
        }
    }
}