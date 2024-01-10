import { redirect } from '@sveltejs/kit';

export async function handle({ event, resolve }) {

    //TODO: Verify user token;

    const token = event.cookies.get('token');

    if (event.url.pathname.startsWith("/signin") && token) {
        throw redirect(302, '/');
    }

    if (event.url.pathname.startsWith("/signup") && token) {
        throw redirect(302, '/');
    }

    if (event.url.pathname == "/") {

        if (!token) {
            throw redirect(302, '/signin');
        }
        
        
        /* if (!user) {
            throw redirect(302, '/login');
        }

        event.locals.user = user; */
    }

    const response = await resolve(event);
    return response;
}