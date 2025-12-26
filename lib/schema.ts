import { pgTable, uuid, varchar, timestamp, date, numeric, integer, pgEnum } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const userRoleEnum = pgEnum('user_role', ['admin', 'employee']);

export const users = pgTable('users', {
    id: uuid('id').defaultRandom().primaryKey(),
    name: varchar('name', { length: 255 }).notNull(),
    email: varchar('email', { length: 255 }).notNull().unique(),
    password: varchar('password', { length: 255 }).notNull(),
    role: userRoleEnum('role').default('employee').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});

export const attendanceStatusEnum = pgEnum('attendance_status', ['Present', 'Absent', 'Half Day', 'Sick Leave', 'Casual Leave', 'Late']);

export const attendance = pgTable('attendance', {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
    date: date('date').notNull(),
    day: varchar('day', { length: 10 }),
    timeIn: timestamp('time_in'),
    timeOut: timestamp('time_out'),
    workedHours: numeric('worked_hours', { precision: 5, scale: 2 }).default('0'),
    overTime: numeric('over_time', { precision: 5, scale: 2 }).default('0'),
    shortMinutes: integer('short_minutes').default(0),
    status: attendanceStatusEnum('status').default('Absent'),
    remarks: varchar('remarks', { length: 255 }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});
