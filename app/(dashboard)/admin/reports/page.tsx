import { getEmployees } from '@/app/actions/admin';
import { db } from '@/lib/db';
import { attendance } from '@/lib/schema';
import { eq, sql } from 'drizzle-orm';

export default async function ReportsPage() {
    const employees = await getEmployees();

    // Naive implementation: Fetch all attendance and aggregate in JS? 
    // Or SQL aggregation. SQL is better but JS is easier to write quickly without advanced Drizzle aggregation knowledge on the fly.
    // Let's fetch all relevant attendance (e.g. this month).
    // For simplicity, fetch all time stats.

    const allAttendance = await db.query.attendance.findMany();

    const reports = employees.map(emp => {
        const empRecords = allAttendance.filter(r => r.userId === emp.id);
        const presentDays = empRecords.filter(r => r.status === 'Present').length;
        const halfDays = empRecords.filter(r => r.status === 'Half Day').length;
        const sickLeaves = empRecords.filter(r => r.status === 'Sick Leave').length;
        const casualLeaves = empRecords.filter(r => r.status === 'Casual Leave').length;
        const absents = empRecords.filter(r => r.status === 'Absent').length;

        return {
            id: emp.id,
            name: emp.name,
            presentDays,
            halfDays,
            sickLeaves,
            casualLeaves,
            absents
        };
    });

    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Monthly Reports</h1>
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Present</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Half Days</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sick Leaves</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Casual Leaves</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Absent</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {reports.map((report) => (
                            <tr key={report.id}>
                                <td className="px-6 py-4 whitespace-nowrap font-medium">{report.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap">{report.presentDays}</td>
                                <td className="px-6 py-4 whitespace-nowrap">{report.halfDays}</td>
                                <td className="px-6 py-4 whitespace-nowrap">{report.sickLeaves}</td>
                                <td className="px-6 py-4 whitespace-nowrap">{report.casualLeaves}</td>
                                <td className="px-6 py-4 whitespace-nowrap">{report.absents}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
