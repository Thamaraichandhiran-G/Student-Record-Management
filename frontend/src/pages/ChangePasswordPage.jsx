import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Loader2, CheckCircle, ShieldCheck } from 'lucide-react';
import { Button, Input } from '../components/ui';

const ChangePasswordPage = () => {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const navigate = useNavigate();

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setSuccessMessage('');

        if (newPassword !== confirmPassword) {
            setError('New passwords do not match.');
            setIsLoading(false);
            return;
        }

        if (newPassword.length < 6) {
            setError('Password must be at least 6 characters.');
            setIsLoading(false);
            return;
        }

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));

        setIsLoading(false);
        setSuccessMessage('Your password has been updated successfully!');

        // Clear form
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');

        // Optional: Redirect after success
        setTimeout(() => {
            navigate(-1); // Go back
        }, 3000);
    };

    return (
        <div className="max-w-2xl mx-auto py-8">
            <div className="mb-8">
                <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-primary-900/10 rounded-2xl flex items-center justify-center text-primary-900 shadow-sm border border-primary-900/10">
                        <Lock size={24} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Security Settings</h1>
                        <p className="text-slate-500 font-medium">Update your account password to stay secure.</p>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
                    <div className="flex items-center gap-3">
                        <ShieldCheck size={20} className="text-green-500" />
                        <h2 className="font-bold text-slate-900">Change Password</h2>
                    </div>
                    <span className="text-[10px] font-black bg-primary-900 text-white px-2.5 py-1.5 rounded-lg tracking-widest uppercase">Member Protection</span>
                </div>

                <form onSubmit={handleChangePassword} className="p-8 space-y-6">
                    <div className="grid gap-6">
                        <Input
                            label="Current Password"
                            type="password"
                            placeholder="••••••••"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            required
                            className="h-12 text-base rounded-xl border-slate-200 focus:ring-primary-900/20 focus:border-primary-900 transition-all font-medium"
                        />

                        <div className="w-full h-px bg-slate-100 my-2"></div>

                        <Input
                            label="New Password"
                            type="password"
                            placeholder="••••••••"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            required
                            className="h-12 text-base rounded-xl border-slate-200 focus:ring-primary-900/20 focus:border-primary-900 transition-all font-medium"
                        />

                        <Input
                            label="Confirm New Password"
                            type="password"
                            placeholder="••••••••"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            className="h-12 text-base rounded-xl border-slate-200 focus:ring-primary-900/20 focus:border-primary-900 transition-all font-medium"
                        />
                    </div>

                    {error && (
                        <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-sm font-bold animate-in fade-in slide-in-from-top-1">
                            {error}
                        </div>
                    )}

                    {successMessage && (
                        <div className="bg-green-50 border border-green-100 text-green-600 px-5 py-4 rounded-xl text-sm font-bold flex items-center shadow-sm animate-in fade-in slide-in-from-top-1">
                            <CheckCircle size={20} className="mr-3 shrink-0" />
                            {successMessage}
                        </div>
                    )}

                    <div className="flex justify-end gap-3 pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => navigate(-1)}
                            className="px-6 rounded-xl font-bold border-slate-200"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="bg-[#083344] hover:bg-[#164e63] px-8 rounded-xl font-bold shadow-lg shadow-primary-900/10 transition-all active:scale-[0.98]"
                        >
                            {isLoading ? <Loader2 className="animate-spin" /> : "Update Password"}
                        </Button>
                    </div>
                </form>
            </div>

            <div className="mt-8 p-6 bg-amber-50 rounded-2xl border border-amber-100 flex gap-4">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0 shadow-sm">
                    <Lock size={20} />
                </div>
                <div>
                    <h4 className="font-bold text-amber-900 text-sm">Security Tip</h4>
                    <p className="text-xs text-amber-700/80 mt-1 leading-relaxed font-medium">
                        Strong passwords use a combination of numbers, symbols, and letters. Avoid using personal information or common phrases.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ChangePasswordPage;
