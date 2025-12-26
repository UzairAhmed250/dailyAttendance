'use client';

import { useActionState } from 'react';
import { createEmployee } from '@/app/actions/admin';
import { useRef, useEffect } from 'react';

export default function AddEmployeeForm() {
    const [state, formAction, isPending] = useActionState(createEmployee, undefined);
    const formRef = useRef<HTMLFormElement>(null);

    useEffect(() => {
        if (state?.success) {
            formRef.current?.reset();
        }
    }, [state?.success]);

    return (
        <form ref={formRef} action={formAction} className="bg-white p-6 rounded-lg shadow-md mb-8">
            <h3 className="text-lg font-semibold mb-4">Add New Employee</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Name</label>
                    <input type="text" name="name" required className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Email</label>
                    <input type="email" name="email" required className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Password</label>
                    <input type="password" name="password" required className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2" />
                </div>
            </div>
            {state?.error && <p className="text-red-500 text-sm mt-2">{state.error}</p>}
            {state?.success && <p className="text-green-500 text-sm mt-2">Employee added successfully!</p>}
            <button type="submit" disabled={isPending} className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-blue-400">
                {isPending ? 'Adding...' : 'Add Employee'}
            </button>
        </form>
    );
}
