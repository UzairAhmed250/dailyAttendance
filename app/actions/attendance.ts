'use server';

import { db } from '@/lib/db';
import { attendance, users } from '@/lib/schema';
import { eq, and } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function upsertAttendance(prevState: any, formData: FormData) {
    const date = formData.get('date') as string;
    const count = parseInt(formData.get('count') as string);

    if (!date) return { error: 'Date is required' };

    try {
        for (let i = 0; i < count; i++) {
            const userId = formData.get(`userId-${i}`) as string;
            // timeIn/timeOut format: "HH:MM"
            const timeInStr = formData.get(`timeIn-${i}`) as string;
            const timeOutStr = formData.get(`timeOut-${i}`) as string;

            // If no timeIn provided, skip or mark absent? 
            // Assumption: If empty, do nothing/delete? For now, if empty, skip.
            if (!timeInStr || !timeOutStr) continue;

            // Calculate Logic
            const [inH, inM] = timeInStr.split(':').map(Number);
            const [outH, outM] = timeOutStr.split(':').map(Number);

            // Worked Hours
            const start = inH + inM / 60;
            const end = outH + outM / 60;
            const workedHours = parseFloat((end - start).toFixed(2));

            let status = 'Present';
            let remarks = '';
            let overTime = 0;
            let shortMinutes = 0;

            // Late Rule: > 09:15
            const isLate = (inH > 9) || (inH === 9 && inM > 15);

            // Short Time Rule: < 8.75 hours (8h 45m)
            const isShortTime = workedHours < 8.75;

            if (isLate || isShortTime) {
                status = 'Half Day';
                remarks = 'Half Day'; // as requested
                if (isLate) remarks += ' (Late)';
                if (isShortTime) remarks += ' (Short Time)';
            }

            // OT / Short Calculation relative to 9 hours
            if (workedHours > 9) {
                overTime = parseFloat((workedHours - 9).toFixed(2));
            } else if (workedHours < 9) {
                // Short minutes (stored as integer minutes? schema says integer)
                // "short_minutes" usually implies minutes. 
                // Logic: (9 - worked) * 60
                shortMinutes = Math.round((9 - workedHours) * 60);
            }

            // Construct Timestamps (combine date + time)
            // Note: date input is YYYY-MM-DD.
            const timeInDate = new Date(`${date}T${timeInStr}:00`);
            const timeOutDate = new Date(`${date}T${timeOutStr}:00`);

            // Check if record exists
            const existing = await db.query.attendance.findFirst({
                where: and(eq(attendance.userId, userId), eq(attendance.date, date)),
            });

            if (existing) {
                await db.update(attendance).set({
                    timeIn: timeInDate,
                    timeOut: timeOutDate,
                    workedHours: workedHours.toString(),
                    overTime: overTime.toString(),
                    shortMinutes: shortMinutes,
                    status: status as any,
                    remarks: remarks,
                }).where(eq(attendance.id, existing.id));
            } else {
                await db.insert(attendance).values({
                    userId,
                    date, // string is fine for date col? Drizzle date is usually string YYYY-MM-DD
                    timeIn: timeInDate,
                    timeOut: timeOutDate,
                    workedHours: workedHours.toString(),
                    overTime: overTime.toString(),
                    shortMinutes: shortMinutes,
                    status: status as any,
                    remarks: remarks,
                });
            }
        }
        revalidatePath('/admin/attendance');
        return { success: true };
    } catch (error) {
        console.error('Attendance error:', error);
        return { error: 'Failed to save attendance' };
    }
}

export async function getAttendanceByDate(date: string) {
    try {
        return await db.query.attendance.findMany({
            where: eq(attendance.date, date),
        });
    } catch (error) {
        return [];
    }
}
