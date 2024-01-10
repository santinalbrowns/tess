import { redirect } from '@sveltejs/kit'

export const actions = {
    default: ({ cookies }) => {
        // eat the cookie
        cookies.set('token', '', {
            path: '/',
            expires: new Date(0),
        })

        // redirect the user
        throw redirect(302, '/signin')
    }
}