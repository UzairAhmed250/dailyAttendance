'use client';

import { useState, useEffect } from 'react';
import { upsertAttendance, getAttendanceByDate } from '@/app/actions/attendance';
import { useActionState } from 'react';

type Employee = {
    id: string;
    name: string;
};

export default function AttendanceForm({ employees }: { employees: Employee[] }) {
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [existingData, setExistingData] = useState<any[]>([]);
    const [state, formAction, isPending] = useActionState(upsertAttendance, undefined);

    useEffect(() => {
        if (date) {
            getAttendanceByDate(date).then(data => setExistingData(data));
        }
    }, [date]);

    // Helper to get time string (HH:MM) from Date object or string
    const getTime = (userId: string, type: 'timeIn' | 'timeOut') => {
        const record = existingData.find(d => d.userId === userId);
        if (!record) return '';
        const val = record[type]; // Date object or string from DB
        if (!val) return '';
        const d = new Date(val);
        // Returns HH:MM
        return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <form action={formAction} className="space-y-6">
            <div className="bg-white p-4 rounded shadow mb-4">
                <label className="block text-sm font-medium text-gray-700">Select Date</label>
                <input
                    type="date"
                    name="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="mt-1 block rounded-md border border-gray-300 px-3 py-2"
                />
            </div>

            <div className="bg-white rounded shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time In</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time Out</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Remarks</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {employees.map((emp, index) => {
                            const record = existingData.find(d => d.userId === emp.id);
                            return (
                                <tr key={emp.id}>
                                    <input type="hidden" name={`userId-${index}`} value={emp.id} />
                                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{emp.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <input
                                            type="time"
                                            name={`timeIn-${index}`}
                                            defaultValue={getTime(emp.id, 'timeIn')}
                                            className="border rounded px-2 py-1"
                                        />
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <input
                                            type="time"
                                            name={`timeOut-${index}`}
                                            defaultValue={getTime(emp.id, 'timeOut')}
                                            className="border rounded px-2 py-1"
                                        />
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {record?.status || '-'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {record?.remarks || '-'}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <input type="hidden" name="count" value={employees.length} />

            <div className="flex justify-end">
                <button
                    type="submit"
                    disabled={isPending}
                    className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:bg-blue-400"
                >
                    {isPending ? 'Saving...' : 'Save Attendance'}
                </button>
            </div>
            {state?.success && <p className="text-green-600 text-center">Attendance saved successfully!</p>}
            {state?.error && <p className="text-red-600 text-center">{state.error}</p>}
        </form>
    );
}
