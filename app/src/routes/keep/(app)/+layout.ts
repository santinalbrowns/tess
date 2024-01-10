import { user } from '$lib/auth';
import { workspaces } from '$lib/workspace';
import type { LayoutLoad } from './(workspaces)/$types';

export const load = (async () => {
    return {
        user: user(),
        workspaces: workspaces()
    };
}) satisfies LayoutLoad;