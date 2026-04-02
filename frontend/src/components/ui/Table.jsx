
import React from 'react';

export const Table = ({ children, className = '', containerClassName = 'overflow-x-auto' }) => (
    <div className={`w-full rounded-xl border border-slate-200 bg-white shadow-sm font-sans overflow-hidden ${className}`}>
        <div className={containerClassName}>
            <table className="w-full text-left text-sm text-slate-600">
                {children}
            </table>
        </div>
    </div>
);

export const TableHeader = ({ children }) => (
    <thead className="bg-slate-50 text-slate-900 border-b border-slate-200">
        <tr>{children}</tr>
    </thead>
);

export const TableBody = ({ children }) => (
    <tbody className="divide-y divide-slate-100">
        {children}
    </tbody>
);

export const TableRow = ({ children, className = '', ...props }) => (
    <tr className={`hover:bg-slate-50/50 transition-colors ${className}`} {...props}>
        {children}
    </tr>
);

export const TableHead = ({ children, className = '' }) => (
    <th className={`px-4 py-3 font-semibold whitespace-nowrap ${className}`}>
        {children}
    </th>
);

export const TableCell = ({ children, className = '' }) => (
    <td className={`px-4 py-3 align-middle ${className}`}>
        {children}
    </td>
);
