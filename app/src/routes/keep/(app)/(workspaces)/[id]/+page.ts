import * as workspace from '$lib/workspace';
import type { PageLoad } from './$types';


export const load = (async ({params}) => {

    const token = localStorage.getItem('token');

    return {
        token: token || undefined,
        workspace: workspace.get(params.id),
    };
}) satisfies PageLoad;