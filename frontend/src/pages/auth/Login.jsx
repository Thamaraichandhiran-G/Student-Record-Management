import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import authVideo from '../../assets/Security Research.mp4';
import { GraduationCap, Mail, Lock, ArrowRight, Loader2, Shield, KeyRound, CheckCircle2 } from 'lucide-react';
import { Button, Input, Card } from '../../components/ui';
import Header from '../../components/Header';

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        localStorage.removeItem('scholar_token');
        localStorage.removeItem('scholar_user');
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        const result = await login(email, password);

        if (result.success) {
            const role = result.user.role?.toUpperCase();
            if (role === 'STUDENT' || role === 'ALUMNI') navigate('/student/dashboard');
            else if (role === 'REGISTRAR') navigate('/registrar/dashboard');
            else if (role === 'ADMIN') navigate('/admin/dashboard');
            else navigate('/');
        } else {
            let errorMessage = result.error;
            if (errorMessage?.includes('503') || errorMessage?.toLowerCase().includes('service unavailable')) {
                errorMessage = 'Server is temporarily unavailable. Please wait a moment and try again.';
            } else if (errorMessage?.includes('Network Error') || errorMessage?.includes('ERR_CONNECTION_REFUSED')) {
                errorMessage = 'Cannot connect to the server. Please check that the backend services are running.';
            }
            setError(errorMessage);
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-white">
            <Header mode="login" />
            <div className="grid lg:grid-cols-2 min-h-screen">
                {/* Visual Pane - Enhanced for clarity and visibility */}
                <div className="hidden lg:flex relative flex-col items-start justify-between p-16 overflow-hidden bg-slate-950">
                    <div className="video-bg-container">
                        <video
                            autoPlay
                            loop
                            muted
                            playsInline
                            className="video-bg-content"
                        >
                            <source src={authVideo} type="video/mp4" />
                        </video>
                        {/* Subtle gradient overlay to keep text legible without shading the whole animation */}
                        <div className="absolute inset-0 bg-gradient-to-br from-slate-950/80 via-slate-950/20 to-transparent" />
                    </div>



                    {/* Bottom branding or empty space to keep focus on animation */}
                    <div className="relative z-10 mt-auto pt-10">
                        <p className="text-white/20 text-[10px] font-black tracking-[0.4em] uppercase">
                            Premium Security Architecture
                        </p>
                    </div>
                </div>

                {/* Right Side - Form */}
                <div className="flex flex-col justify-center px-4 sm:px-6 lg:px-20 xl:px-32 relative bg-white pt-0">
                    <div className="mx-auto w-full max-w-md">
                        <div className="mb-12">
                            <h2 className="text-4xl font-bold text-slate-900 tracking-tight font-display">Welcome Back</h2>
                            <p className="mt-4 text-slate-500 font-medium text-lg">Enter your scholarship credentials to continue.</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-8">
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 ml-1">Email Address</label>
                                    <div className="relative">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 z-10 pointer-events-none" size={20} />
                                        <Input
                                            type="email"
                                            placeholder="name@institution.edu"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            required
                                            className="input-premium h-14 pl-12 text-lg font-medium"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 ml-1">Password</label>
                                    <div className="relative">
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 z-10 pointer-events-none" size={20} />
                                        <Input
                                            type="password"
                                            placeholder="••••••••"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            required
                                            className="input-premium h-14 pl-12 text-lg font-medium"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end">
                                <Link to="/forgot-password" size="sm" className="text-sm font-bold text-blue-600 hover:text-blue-700 transition-colors">
                                    Forgot password?
                                </Link>
                            </div>

                            {error && (
                                <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-4 rounded-2xl flex gap-3 items-center animate-in fade-in slide-in-from-top-2">
                                    <div className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
                                    <p className="text-sm font-bold leading-tight">{error}</p>
                                </div>
                            )}

                            <Button
                                type="submit"
                                className="btn-premium w-full h-14 text-lg font-bold rounded-2xl bg-slate-900 hover:bg-slate-800 shadow-xl shadow-slate-900/20 group"
                                disabled={isLoading}
                            >
                                {isLoading ? <Loader2 className="animate-spin" /> : (
                                    <>
                                        Sign In
                                        <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </Button>

                            <div className="mt-12 pt-10 border-t border-slate-100">
                                <p className="text-slate-500 text-center font-medium">
                                    Are you a graduate? {" "}
                                    <Link to="/register-alumni" className="text-blue-600 font-bold hover:underline decoration-blue-600/30 underline-offset-4">
                                        Register as Alumni
                                    </Link>
                                </p>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;

