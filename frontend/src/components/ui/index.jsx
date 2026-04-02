
import { useState, useId } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from "../../lib/utils";
export { cn };

export function Button({ className, variant = "primary", size = "md", children, ...props }) {
    const variants = {
        primary: "bg-primary-900 text-white hover:bg-primary-950 shadow-sm",
        secondary: "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 shadow-sm",
        ghost: "hover:bg-slate-100 text-slate-600",
        danger: "bg-red-600 text-white hover:bg-red-700 shadow-sm",
    };

    const sizes = {
        sm: "px-3 py-1.5 text-sm",
        md: "px-5 py-2.5",
        lg: "px-6 py-3 text-lg",
        icon: "p-2",
    };

    return (
        <button
            className={cn(
                "rounded-xl font-medium transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2",
                variants[variant],
                sizes[size],
                className
            )}
            {...props}
        >
            {children}
        </button>
    );
}

export function Card({ className, children, ...props }) {
    return (
        <div className={cn("bg-white rounded-2xl border border-slate-200 overflow-hidden", className)} {...props}>
            {children}
        </div>
    );
}

export function Input({ label, error, className, type, id, name, ...props }) {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === 'password';
    const generatedId = useId();
    const inputId = id || name || generatedId;

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    return (
        <div className="space-y-1.5 relative">
            {label && <label htmlFor={inputId} className="text-sm font-medium text-slate-700 block">{label}</label>}
            <div className="relative">
                <input
                    id={inputId}
                    name={name}
                    type={isPassword ? (showPassword ? 'text' : 'password') : type}
                    className={cn(
                        "w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-900/10 focus:border-primary-900 transition-all bg-slate-50 focus:bg-white",
                        isPassword && "pr-12",
                        error && "border-red-300 focus:border-red-500 focus:ring-red-500/10",
                        className
                    )}
                    {...props}
                />
                {isPassword && (
                    <button
                        type="button"
                        onClick={togglePasswordVisibility}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-600 transition-colors focus:outline-none"
                    >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                )}
            </div>
            {error && <p className="text-xs text-red-500">{error}</p>}
        </div>
    );
}

export function Badge({ children, variant = "default" }) {
    const variants = {
        default: "bg-slate-100 text-slate-600",
        success: "bg-green-100 text-green-700",
        warning: "bg-amber-100 text-amber-700",
        error: "bg-red-100 text-red-700",
        primary: "bg-primary-900/10 text-primary-900",
    };

    return (
        <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-semibold", variants[variant])}>
            {children}
        </span>
    );
}

export { default as StatusBadge } from './StatusBadge';
export { default as Modal } from './Modal';
export * from './Table';
