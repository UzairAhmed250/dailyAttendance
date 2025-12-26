import 'dotenv/config';
import { db } from './db';
import { users } from './schema';
import { hash } from 'bcryptjs';

async function main() {
    const password = await hash('admin123', 10);

    try {
        await db.insert(users).values({
            name: 'Admin User',
            email: 'admin@example.com',
            password: password,
            role: 'admin',
        });
        console.log('Seed done');
    } catch (error) {
        console.error('Seed failed:', error);
    }
    process.exit(0);
}

main();
