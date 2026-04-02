import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Bell, User, LogOut, ChevronDown, LogIn, Home, Search, Shield, Lock } from 'lucide-react';
import logo from '../assets/logo1.jpg';
import { cn } from '../lib/utils';

const Header = ({ mode = "dashboard" }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [photoSrc, setPhotoSrc] = useState(null);
    const profileDropdownRef = useRef(null);
    const notificationDropdownRef = useRef(null);

    useEffect(() => {
        const studentId = user?.details?.studentId || user?.details?.rollNo;
        if ((user?.role === 'ROLE_STUDENT' || user?.role === 'ROLE_ALUMNI') && studentId) {
            const token = localStorage.getItem('scholar_token');
            const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8060';
            fetch(`${apiBaseUrl}/students/${studentId}/photo`, {
                headers: { 'Authorization': `Bearer ${token}` }
            })
                .then(res => res.ok ? res.blob() : null)
                .then(blob => {
                    if (blob) setPhotoSrc(URL.createObjectURL(blob));
                })
                .catch(err => console.debug("Header avatar fetch failed:", err));
        }
    }, [user]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
                setIsProfileOpen(false);
            }
            if (notificationDropdownRef.current && !notificationDropdownRef.current.contains(event.target)) {
                setIsNotificationsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const renderRightContent = () => {
        if (mode === "landing") {
            return (
                <div className="flex items-center gap-4">
                    <Link to="/login" className="flex items-center gap-2 px-6 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-2xl font-bold transition-all border border-white/20 backdrop-blur-md shadow-xl active:scale-95">
                        <LogIn size={18} />
                        Login
                    </Link>
                </div>
            );
        }

        if (mode === "login" || mode === "forgot-password") {
            return (
                <Link to="/" className="flex items-center gap-2 px-5 py-2 hover:bg-white/10 text-white rounded-2xl font-bold transition-all border border-transparent hover:border-white/10 active:scale-95">
                    <Home size={18} />
                    Home
                </Link>
            );
        }

        return (
            <div className="flex items-center gap-3 sm:gap-5">
                {/* Notifications */}
                <div className="relative" ref={notificationDropdownRef}>
                    <button
                        onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                        className={cn(
                            "p-2.5 rounded-2xl transition-all relative group",
                            isNotificationsOpen ? "bg-white/20 text-white" : "hover:bg-white/10 text-white/70 hover:text-white"
                        )}
                    >
                        <Bell size={20} />
                        <span className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full border-2 border-slate-900 group-hover:scale-125 transition-transform"></span>
                    </button>

                    {isNotificationsOpen && (
                        <div className="absolute right-0 mt-3 w-80 bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                            <div className="px-6 py-5 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                                <h4 className="font-bold text-slate-900 font-display">Notifications</h4>
                                <span className="text-[10px] font-black bg-blue-600 text-white px-2 py-1 rounded-lg tracking-widest uppercase">2 New</span>
                            </div>
                            <div className="max-h-[300px] overflow-y-auto">
                                <div className="p-5 hover:bg-slate-50 transition-colors border-b border-slate-50 cursor-pointer group">
                                    <div className="flex gap-4">
                                        <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all">
                                            <Shield size={20} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-900 font-display">Login Detected</p>
                                            <p className="text-xs text-slate-500 font-medium leading-relaxed">Secure access from Chrome on Windows.</p>
                                            <p className="text-[10px] text-slate-400 font-bold mt-1 tracking-wider uppercase">2 Minutes Ago</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="p-4 bg-slate-50/80 text-center">
                                <button className="text-xs font-black text-blue-600 tracking-widest hover:underline uppercase">View All Activity</button>
                            </div>
                        </div>
                    )}
                </div>

                <div className="w-px h-8 bg-white/10 hidden sm:block"></div>

                {/* Profile */}
                <div className="relative" ref={profileDropdownRef}>
                    <button
                        onClick={() => setIsProfileOpen(!isProfileOpen)}
                        className={cn(
                            "flex items-center gap-3 p-1.5 pr-4 rounded-2xl transition-all group",
                            isProfileOpen ? "bg-white/20" : "hover:bg-white/10"
                        )}
                    >
                        <div className="relative">
                            {(user?.role === 'ROLE_STUDENT' || user?.role === 'ROLE_ALUMNI') && photoSrc ? (
                                <img
                                    src={photoSrc}
                                    alt="Profile"
                                    className="w-10 h-10 rounded-xl border border-white/20 object-cover shadow-lg"
                                />
                            ) : (
                                <img
                                    src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.name}&background=0f172a&color=fff`}
                                    alt="Profile"
                                    className="w-10 h-10 rounded-xl border border-white/20 object-cover shadow-lg"
                                />
                            )}
                            <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-400 border-2 border-slate-900 rounded-full"></div>
                        </div>
                        <div className="hidden sm:block text-left">
                            <p className="text-sm font-bold text-white leading-none font-display mb-1">{user?.name || "Guest"}</p>
                            <p className="text-[10px] font-black text-white/40 tracking-widest uppercase">
                                {user?.userType === 'ALUMNI' ? 'ALUMNI' : (user?.role?.replace('ROLE_', '') || "User")}
                            </p>
                        </div>
                        <ChevronDown size={14} className={cn("text-white/40 transition-transform duration-300", isProfileOpen && "rotate-180")} />
                    </button>

                    {isProfileOpen && (
                        <div className="absolute right-0 mt-3 w-64 bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                            <div className="p-6 bg-slate-50/50 border-b border-slate-50 flex items-center gap-4">
                                {(user?.role === 'ROLE_STUDENT' || user?.role === 'ROLE_ALUMNI') && photoSrc ? (
                                    <img src={photoSrc} alt="" className="w-14 h-14 rounded-2xl object-cover border border-slate-200 shadow-sm" />
                                ) : (
                                    <img src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.name}&background=0f172a&color=fff`} alt="" className="w-14 h-14 rounded-2xl object-cover border border-slate-200 shadow-sm" />
                                )}
                                <div>
                                    <p className="font-bold text-slate-900 font-display">{user?.name}</p>
                                    <p className="text-[10px] text-slate-400 font-black tracking-widest uppercase">
                                        {user?.userType === 'ALUMNI' ? 'ALUMNI' : (user?.role?.replace('ROLE_', '') || 'User')}
                                    </p>
                                </div>
                            </div>
                            <div className="p-3">
                                <button
                                    onClick={() => {
                                        navigate('/change-password');
                                        setIsProfileOpen(false);
                                    }}
                                    className="w-full flex items-center gap-4 px-4 py-3.5 text-sm font-bold text-slate-600 hover:bg-slate-50 hover:text-blue-600 rounded-2xl transition-all group"
                                >
                                    <Lock size={18} className="text-slate-400 group-hover:text-blue-600" /> Account Security
                                </button>
                                <div className="my-2 border-t border-slate-100 mx-3"></div>
                                <button
                                    onClick={handleLogout}
                                    className="w-full flex items-center gap-4 px-4 py-3.5 text-sm font-bold text-red-600 hover:bg-red-50 rounded-2xl transition-all group"
                                >
                                    <LogOut size={18} /> Sign Out Securely
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    return (
        <header className="sticky top-0 left-0 right-0 h-20 z-50 flex items-center justify-between px-8 bg-slate-950/80 border-b border-white/5 backdrop-blur-xl">
            <Link to="/" className="flex items-center gap-4 hover:opacity-90 transition-opacity group">
                <div className="relative">
                    <img
                        src={logo}
                        alt="ScholarVault"
                        className="h-10 w-10 sm:h-12 sm:w-12 rounded-2xl object-cover border border-white/10 shadow-2xl group-hover:scale-110 transition-transform"
                    />
                </div>
                <div>
                    <h1 className="text-white font-bold text-xl sm:text-2xl leading-none tracking-tight font-display">ScholarVault</h1>
                    <p className="text-white/40 text-[10px] font-black tracking-[0.3em] mt-1.5 uppercase">Institutional Archive</p>
                </div>
            </Link>

            {renderRightContent()}
        </header>
    );
};


export default Header;
