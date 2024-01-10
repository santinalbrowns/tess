import { goto } from '$app/navigation';
import { error } from '@sveltejs/kit';
import { Body, fetch } from '@tauri-apps/api/http'

export const BASE_URL: string = "http://localhost:6503";

export const signup = async (email: string, password: string) => {
    const response = await fetch(`${BASE_URL}/signup`, {
        method: "POST",
        headers: {
            'content-type': 'application/json',
        },
        body: Body.json({ email, password })
    });

    if (response.ok) {

        const data: any = response.data;

        localStorage.setItem('token', data.token);

        return goto("/", { replaceState: true });

    } else {
        throw error(response.status, { message: response.data as string });
    }
}

export const token = () => {
    const token = localStorage.getItem('token');

    if (!token) throw goto('/signin');

    return token;
}

export const guard = async () => {
    const toke = token();

    try {
        const response = await fetch('http://localhost:3000/auth/profile', {
            method: 'GET',
            headers: {
                'content-type': 'application/json',
                'authorization': `bearer ${toke}`
            },
        });

        const data: any = response.data;

        return data as User;

    } catch (error) {
        goto('/signin');

    }
}