'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { generateToken, validateToken, getTokenData } from './auth-utils';


export const setAuthCookie = async (token: string) => {
    const cookieStore = await cookies();

    cookieStore.set('auth-token', token, {
        maxAge: 3 * 24 * 60 * 60, // 3 days
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
    });
};


export const getAuthCookie = async (): Promise<string | undefined> => {
    const cookieStore = await cookies();
    return cookieStore.get('auth-token')?.value;
};


export const removeAuthCookie = async () => {
    const cookieStore = await cookies();
    cookieStore.delete('auth-token');
};


export const requireAuth = async (redirectPath: string = '/') => {
    const token = await getAuthCookie();
    if (!token || !validateToken(token)) {
        redirect(`${redirectPath}?redirect=${encodeURIComponent(redirectPath)}`);
    }
    return getTokenData(token);
};

export const loginAction = async (username: string, password: string) => {
    // Simple authentication - in a real app, I'll verify against a database
    if (username === 'admin' && password === 'admin') {
        const token = generateToken(username);
        await setAuthCookie(token);

        return { success: true };
    }

    return { success: false, error: 'Invalid credentials' };
};

export const logoutAction = async () => {
    await removeAuthCookie();
    redirect('/');
};