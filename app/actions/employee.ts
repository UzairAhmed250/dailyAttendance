'use server';

import { db } from '@/lib/db';
import { attendance } from '@/lib/schema';
import { eq, desc } from 'drizzle-orm';
import { getSession } from '@/lib/auth';

export async function getMyAttendance() {
    const session = await getSession();
    if (!session) return [];

    try {
        return await db.query.attendance.findMany({
            where: eq(attendance.userId, session.user.id),
            orderBy: [desc(attendance.date)],
        });
    } catch (error) {
        return [];
    }
}
