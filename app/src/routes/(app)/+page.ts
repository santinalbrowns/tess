import { guard } from '$lib/api';
import type { PageLoad } from './$types';

export const load = (async () => {

    const user = await guard();

    return {};
}) satisfies PageLoad;