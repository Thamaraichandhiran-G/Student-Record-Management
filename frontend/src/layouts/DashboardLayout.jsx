import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, User, FileText, ScrollText, Search, ShieldCheck, Settings, GraduationCap, BarChart, ChevronRight, LogOut } from 'lucide-react';
import { cn } from '../lib/utils';
import Header from '../components/Header';

const DashboardLayout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const getNavItems = () => {
        switch (user?.role?.toUpperCase()) {
            case 'STUDENT':
                return [
                    { icon: LayoutDashboard, label: 'Overview', path: '/student/dashboard' },
                    { icon: User, label: 'My Profile', path: '/student/profile' },
                    { icon: FileText, label: 'Documents', path: '/student/documents' },
                ];
            case 'ALUMNI':
                return [
                    { icon: LayoutDashboard, label: 'Overview', path: '/student/dashboard' },
                    { icon: User, label: 'My Profile', path: '/student/profile' },
                    { icon: FileText, label: 'Documents', path: '/student/documents' },
                    { icon: ScrollText, label: 'Transcript', path: '/student/transcript' },
                ];
            case 'REGISTRAR':
                return [
                    { icon: LayoutDashboard, label: 'Overview', path: '/registrar/dashboard' },
                    { icon: Search, label: 'Student Search', path: '/registrar/students' },
                    { icon: ShieldCheck, label: 'Verification', path: '/registrar/verification' },
                    { icon: BarChart, label: 'Reports', path: '/registrar/reports' },
                    { icon: GraduationCap, label: 'Alumni Status', path: '/registrar/alumni-requests' },
                ];
            case 'ADMIN':
                return [
                    { icon: LayoutDashboard, label: 'Overview', path: '/admin/dashboard' },
                    { icon: User, label: 'Manage Users', path: '/admin/users' },
                    { icon: Settings, label: 'Policies', path: '/admin/settings' },
                    { icon: ShieldCheck, label: 'Audit Logs', path: '/admin/audit' },
                ];
            default: return [];
        }
    };

    return (
        <div className="flex flex-col h-screen bg-slate-50 overflow-hidden font-sans selection:bg-primary-900/10">
            {/* Header */}
            <Header />

            {/* Main Content - Sidebar + Content Area */}
            <div className="flex flex-1 pt-0 overflow-hidden">
                {/* Sidebar */}
                <aside className="w-64 bg-white border-r border-slate-200/60 flex flex-col z-10 shadow-[20px_0_30px_-10px_rgba(0,0,0,0.02)]">
                    <div className="flex-1 px-4 py-10 space-y-2 overflow-y-auto custom-scrollbar">
                        {getNavItems().map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                className={({ isActive }) => cn(
                                    "flex items-center gap-3.5 px-4 py-3.5 rounded-2xl text-[13px] font-black tracking-widest transition-all duration-300 group relative overflow-hidden",
                                    isActive
                                        ? "bg-[#083344] text-white active:scale-[0.98]"
                                        : "text-slate-500 hover:bg-slate-50 hover:text-primary-900"
                                )}
                            >
                                {({ isActive }) => (
                                    <>
                                        <item.icon size={18} className={cn(
                                            "transition-all duration-300 group-hover:scale-110",
                                            isActive ? "text-white" : "text-slate-400 group-hover:text-primary-900"
                                        )} />
                                        <span className="relative z-10">{item.label}</span>
                                        {isActive && (
                                            <div className="absolute right-3 opacity-50 group-hover:translate-x-1 transition-transform">
                                                <ChevronRight size={14} />
                                            </div>
                                        )}
                                        {/* Hover Glow Effect */}
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                                    </>
                                )}
                            </NavLink>
                        ))}
                    </div>

                    {/* Sidebar Logout Button */}
                    <div className="p-4 border-t border-slate-100">
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-3.5 px-4 py-3.5 rounded-2xl text-[13px] font-black tracking-widest text-red-600 hover:bg-red-50 transition-all duration-300 group relative overflow-hidden active:scale-[0.98]"
                        >
                            <LogOut size={18} className="transition-all duration-300 group-hover:scale-110" />
                            <span className="relative z-10">SIGN OUT</span>
                            {/* Hover Glow Effect */}
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-red-500/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                        </button>
                    </div>
                </aside>

                {/* Main Content Area */}
                <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
                    {/* Background Visual Enhancements */}
                    <div className="absolute inset-0 z-0 opacity-[0.02] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#083344 1px, transparent 1px)', backgroundSize: '32px 32px' }}></div>
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary-900/5 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

                    <div className="flex-1 overflow-y-auto p-6 sm:p-10 z-10 scroll-smooth custom-scrollbar">
                        <div className="max-w-[1400px] mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
                            <Outlet />
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
