'use server';

import { db } from '@/lib/db';
import { users } from '@/lib/schema';
import { eq } from 'drizzle-orm';
import { compare } from 'bcryptjs';
import { login, logout } from '@/lib/auth';
import { redirect } from 'next/navigation';

export async function loginAction(prevState: any, formData: FormData) {
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    if (!email || !password) {
        return { error: 'Please enter all fields' };
    }

    try {
        const user = await db.query.users.findFirst({
            where: eq(users.email, email),
        });

        if (!user) {
            return { error: 'Invalid credentials' };
        }

        const passwordsMatch = await compare(password, user.password);
        if (!passwordsMatch) {
            return { error: 'Invalid credentials' };
        }

        await login({ id: user.id, email: user.email, name: user.name, role: user.role });
        return { success: true };
    } catch (error) {
        console.error('Login error:', error);
        return { error: 'Something went wrong' };
    }
}

export async function logoutAction() {
    await logout();
    redirect('/login');
}
