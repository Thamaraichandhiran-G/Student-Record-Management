import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Button, Input, Card } from '../../components/ui';
import { authAPI } from '../../lib/api';
import { Lock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [token, setToken] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const emailParam = searchParams.get('email');
        const tokenParam = searchParams.get('token');

        if (emailParam) setEmail(emailParam);
        if (tokenParam) setToken(tokenParam);

        if (!emailParam || !tokenParam) {
            setError('Invalid password reset link.');
        }
    }, [searchParams]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (newPassword !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        if (newPassword.length < 6) {
            setError('Password must be at least 6 characters long.');
            return;
        }

        setLoading(true);
        try {
            await authAPI.resetPassword({ email, token, newPassword });
            setSuccess('Password reset successfully! Redirecting to login...');
            setTimeout(() => {
                navigate('/login');
            }, 3000);
        } catch (err) {
            setError(err.response?.data?.message || err.message || 'Failed to reset password. Link may be expired.');
        } finally {
            setLoading(false);
        }
    };

    if (!email || !token) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
                <Card className="w-full max-w-md p-8 text-center space-y-4">
                    <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
                        <XCircle size={32} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900">Invalid Link</h2>
                    <p className="text-slate-600">The password reset link is invalid or missing parameters.</p>
                    <Button onClick={() => navigate('/login')} className="w-full">Back to Login</Button>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-md p-8 space-y-8 bg-white shadow-xl rounded-2xl animate-in fade-in zoom-in duration-500">
                <div className="text-center space-y-2">
                    <div className="w-16 h-16 bg-primary-50 text-primary-900 rounded-2xl flex items-center justify-center mx-auto mb-6 transform rotate-3">
                        <Lock size={32} />
                    </div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Reset Password</h1>
                    <p className="text-slate-500 font-medium">Enter your new password below.</p>
                </div>

                {error && (
                    <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium flex items-center gap-3 animate-in slide-in-from-top-2">
                        <AlertCircle size={18} />
                        {error}
                    </div>
                )}

                {success && (
                    <div className="p-4 bg-green-50 text-green-700 rounded-xl text-sm font-medium flex items-center gap-3 animate-in slide-in-from-top-2">
                        <CheckCircle size={18} />
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">New Password</label>
                        <Input
                            type="password"
                            placeholder="••••••••"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            required
                            className="h-12 bg-slate-50 border-slate-200 focus:bg-white transition-all rounded-xl"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Confirm Password</label>
                        <Input
                            type="password"
                            placeholder="••••••••"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            className="h-12 bg-slate-50 border-slate-200 focus:bg-white transition-all rounded-xl"
                        />
                    </div>

                    <Button
                        type="submit"
                        className="w-full h-12 bg-[#083344] hover:bg-[#164e63] text-white font-bold rounded-xl shadow-lg shadow-primary-900/20 active:scale-[0.98] transition-all"
                        disabled={loading}
                    >
                        {loading ? 'Resetting...' : 'Reset Password'}
                    </Button>
                </form>
            </Card>
        </div>
    );
};

export default ResetPassword;
