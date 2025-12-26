import { getMyAttendance } from '@/app/actions/employee';

export default async function MyLeavesPage() {
    const attendance = await getMyAttendance();
    const leaves = attendance.filter(r =>
        r.status === 'Sick Leave' ||
        r.status === 'Casual Leave' ||
        r.status === 'Absent' ||
        r.status === 'Half Day'
    );

    // Calculate quotas
    // Simple logic: Count distinct leaves in current month
    // Allow 1 Sick, 1 Casual? 
    // Just display used leaves for now.

    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">My Leaves & Absences</h1>
            <div className="bg-white rounded-lg shadow overflow-hidden mb-6">
                <div className="p-4 bg-blue-50">
                    <p className="text-sm text-blue-700">Note: This list includes Absents, Half Days, and Approved Leaves.</p>
                </div>
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Remarks</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {leaves.map((record) => (
                            <tr key={record.id}>
                                <td className="px-6 py-4 whitespace-nowrap">{new Date(record.date).toLocaleDateString()}</td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                                        ${record.status === 'Sick Leave' ? 'bg-purple-100 text-purple-800' :
                                            record.status === 'Casual Leave' ? 'bg-blue-100 text-blue-800' :
                                                'bg-red-100 text-red-800'}`}>
                                        {record.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-gray-500">{record.remarks}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {leaves.length === 0 && <p className="p-6 text-center text-gray-500">No leaves or absences recorded.</p>}
            </div>
        </div>
    );
}
