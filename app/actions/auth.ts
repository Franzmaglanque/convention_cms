'use server';

import { cookies } from 'next/headers';

export async function createSession(token: string) {
  const cookieStore = await cookies();
  
  cookieStore.set('auth-token', token, {
    httpOnly: true,
    secure: false, // Set to false so HTTP internal IP / localhost stores the cookie properly
    sameSite: 'lax',
    path: '/',
    // Set expiry based on your JWT payload if needed, or leave as session cookie
    maxAge: 60 * 60 * 24 * 7, // 1 week
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete('auth-token');
}