'use server';

import { db } from '@/lib/db';
import { users } from '@/lib/schema';
import { hash } from 'bcryptjs';
import { revalidatePath } from 'next/cache';
import { eq } from 'drizzle-orm';

export async function createEmployee(prevState: any, formData: FormData) {
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    if (!name || !email || !password) {
        return { error: 'All fields are required' };
    }

    try {
        const hashedPassword = await hash(password, 10);
        await db.insert(users).values({
            name,
            email,
            password: hashedPassword,
            role: 'employee',
        });
        revalidatePath('/admin/employees');
        return { success: true };
    } catch (error: any) {
        console.error('Create employee error:', error);
        if (error.code === '23505') { // Unique constraint violation
            return { error: 'Email already exists' };
        }
        return { error: 'Failed to create employee' };
    }
}

export async function getEmployees() {
    try {
        return await db.query.users.findMany({
            where: eq(users.role, 'employee'),
            orderBy: (users, { desc }) => [desc(users.createdAt)],
        });
    } catch (error) {
        return [];
    }
}
