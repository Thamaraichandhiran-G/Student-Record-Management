
import React from 'react';
import { CheckCircle2, Clock, XCircle, AlertCircle } from 'lucide-react';

const variants = {
    success: 'bg-green-50 text-green-700 border-green-200',
    warning: 'bg-amber-50 text-amber-700 border-amber-200',
    error: 'bg-red-50 text-red-700 border-red-200',
    neutral: 'bg-slate-50 text-slate-700 border-slate-200',
    info: 'bg-blue-50 text-blue-700 border-blue-200',
};

const icons = {
    success: CheckCircle2,
    warning: Clock,
    error: XCircle,
    neutral: AlertCircle,
    info: AlertCircle,
};

const StatusBadge = ({ status = 'neutral', children, className = '' }) => {
    // Map common status strings to variants if a direct variant isn't provided
    let variant = status;
    if (['verified', 'approved', 'completed', 'paid'].includes(status.toLowerCase())) variant = 'success';
    if (['pending', 'processing', 'submitted'].includes(status.toLowerCase())) variant = 'warning';
    if (['rejected', 'failed', 'overdue'].includes(status.toLowerCase())) variant = 'error';
    if (!variants[variant]) variant = 'neutral';

    const Icon = icons[variant] || icons.neutral;
    const style = variants[variant];

    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${style} ${className}`}>
            <Icon size={12} className="shrink-0" />
            <span className="capitalize">{children || status}</span>
        </span>
    );
};

export default StatusBadge;
