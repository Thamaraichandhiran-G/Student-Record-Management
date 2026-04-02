import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Mail, Shield, Loader2 } from 'lucide-react';
import { Button, Input, Card } from '../../components/ui';
import Header from '../../components/Header';
import { authAPI } from '../../lib/api';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');
        setIsLoading(true);

        try {
            await authAPI.forgotPassword(email);
            setSuccessMessage(`Password reset link sent to ${email}. Please check your inbox.`);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to send reset link. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-white font-sans">
            <Header mode="forgot-password" />
            <div className="pt-16 grid lg:grid-cols-2 min-h-screen">
                {/* Visual Side */}
                <div className="hidden lg:flex relative bg-[#083344] items-center justify-center p-12 order-last overflow-hidden">
                    <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '32px 32px' }}></div>
                    <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-primary-900/20 rounded-full blur-3xl"></div>

                    <div className="relative z-10 text-white max-w-lg">
                        <div className="w-16 h-16 bg-white/10 backdrop-blur-lg rounded-2xl flex items-center justify-center mb-10 border border-white/20 shadow-2xl">
                            <Shield size={32} className="text-white" />
                        </div>
                        <h2 className="text-5xl font-extrabold mb-8 leading-tight tracking-tight text-white/95">
                            Always Keep Your <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-white/60">Records Secure</span>
                        </h2>
                        <p className="text-white/60 text-xl leading-relaxed mb-8 font-medium">
                            Our recovery system ensures that you can regain access to your academic archive safely and quickly.
                        </p>
                    </div>
                </div>

                {/* Form Side */}
                <div className="flex flex-col justify-center px-4 sm:px-6 lg:px-12 xl:px-24 relative bg-white">
                    <div className="mx-auto w-full max-w-sm lg:w-full">
                        <Link to="/login" className="inline-flex items-center text-sm font-bold text-slate-400 hover:text-primary-900 mb-10 transition-all group uppercase tracking-widest">
                            <ArrowLeft size={16} className="mr-2 group-hover:-translate-x-1 transition-transform" />
                            Back to Login
                        </Link>

                        <div className="mb-10">
                            <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">Forgot Password?</h2>
                            <p className="mt-3 text-slate-500 font-medium">Don't worry! It happens. Please enter the email associated with your account.</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <Input
                                label="Email Address"
                                type="email"
                                placeholder="name@kce.ac.in"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                autoFocus
                                className="h-12 text-base rounded-xl border-slate-200 focus:ring-primary-900/20 focus:border-primary-900 transition-all font-medium"
                            />

                            {error && <p className="text-sm text-red-500 bg-red-50 p-4 rounded-xl border border-red-100 font-semibold animate-in fade-in slide-in-from-top-1">{error}</p>}
                            {successMessage && <p className="text-sm text-green-600 bg-green-50 p-4 rounded-xl border border-green-100 flex items-center font-semibold animate-in fade-in slide-in-from-top-1"><CheckCircle size={18} className="mr-3" /> {successMessage}</p>}

                            <Button
                                type="submit"
                                className="w-full py-4 text-lg font-bold rounded-xl bg-[#083344] hover:bg-[#164e63] shadow-xl shadow-primary-900/20 transition-all active:scale-[0.98]"
                                disabled={isLoading || successMessage}
                            >
                                {isLoading ? <Loader2 className="animate-spin" /> : (successMessage ? "Reset Link Sent" : "Send Reset Link")}
                            </Button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
