import { getEmployees } from '@/app/actions/admin';
import AttendanceForm from './attendance-form';

export default async function AttendancePage() {
    const employees = await getEmployees();
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Mark Attendance</h1>
            <AttendanceForm employees={employees} />
        </div>
    );
}
