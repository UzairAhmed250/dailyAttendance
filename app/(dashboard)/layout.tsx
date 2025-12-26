import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { logoutAction } from '@/app/actions/auth';

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await getSession();
    if (!session) {
        redirect('/login');
    }

    const role = session.user.role;

    return (
        <div className="flex h-screen bg-gray-100">
            {/* Sidebar */}
            <aside className="w-64 bg-white shadow-md flex flex-col">
                <div className="p-4 border-b">
                    <h1 className="text-xl font-bold text-gray-800">Attendance App</h1>
                    <p className="text-sm text-gray-500">Welcome, {session.user.name}</p>
                </div>
                <nav className="flex-1 p-4 space-y-2">
                    <Link href="/dashboard" className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded">
                        Dashboard
                    </Link>
                    {role === 'admin' && (
                        <>
                            <Link href="/admin/employees" className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded">
                                Employees
                            </Link>
                            <Link href="/admin/attendance" className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded">
                                Mark Attendance
                            </Link>
                            <Link href="/admin/reports" className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded">
                                Reports
                            </Link>
                        </>
                    )}
                    {role === 'employee' && (
                        <>
                            <Link href="/dashboard/my-attendance" className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded">
                                My Attendance
                            </Link>
                            <Link href="/dashboard/leaves" className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded">
                                My Leaves
                            </Link>
                        </>
                    )}
                </nav>
                <div className="p-4 border-t">
                    <form action={logoutAction}>
                        <button className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded">
                            Logout
                        </button>
                    </form>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto p-8">
                {children}
            </main>
        </div>
    );
}
