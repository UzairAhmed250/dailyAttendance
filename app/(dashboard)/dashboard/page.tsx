import { getSession } from '@/lib/auth';

export default async function DashboardPage() {
    const session = await getSession();

    return (
        <div>
            <h2 className="text-2xl font-bold mb-4">Dashboard</h2>
            <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-2">Welcome Back!</h3>
                <p className="text-gray-600">You are logged in as {session?.user?.name} ({session?.user?.role}).</p>
            </div>
        </div>
    );
}
