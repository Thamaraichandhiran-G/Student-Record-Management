import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import authVideo from '../../assets/Security Research.mp4';
import {
    GraduationCap, Mail, Lock, Phone, User, Calendar,
    MapPin, BookOpen, GraduationCap as DegreeIcon,
    Hash, FileUp, ArrowLeft, CheckCircle2, Shield,
    Sparkles, ArrowRight
} from 'lucide-react';
import { Button, Input, Card } from '../../components/ui';
import Header from '../../components/Header';
import { authAPI } from '../../lib/api';

const AlumniRegistration = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '', email: '', phoneNumber: '', password: '',
        dateOfBirth: '', address: '', programme: '',
        course: '', rollNo: '', passoutYear: '',
        department: '', batch: '', college: '',
    });
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            await authAPI.registerAlumni(formData);
            setIsSubmitted(true);
        } catch (err) {
            setError(err.response?.data?.message || err.message || 'Registration failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    if (isSubmitted) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
                <Card className="max-w-md w-full p-10 text-center animate-in zoom-in-95 duration-500 rounded-[40px] shadow-2xl">
                    <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-8 animate-bounce">
                        <CheckCircle2 size={48} className="text-emerald-500" />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900 mb-4 font-display">Application Received!</h2>
                    <p className="text-slate-500 mb-10 text-lg font-medium leading-relaxed">
                        Your academic documents are now being reviewed by the registrar. We'll secure your portal access shortly.
                    </p>
                    <Button onClick={() => navigate('/login')} className="w-full h-14 text-lg font-bold rounded-2xl bg-slate-900 hover:bg-slate-800 transition-all">
                        Return to Portal
                    </Button>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white">
            <Header mode="login" />



            <div className="pt-12 pb-20 px-4 relative z-10">
                <div className="max-w-6xl mx-auto">
                    <Link to="/login" className="inline-flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-all mb-12 font-bold group">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                            <ArrowLeft size={20} />
                        </div>
                        Back to Portal Access
                    </Link>

                    <div className="grid lg:grid-cols-12 gap-16">
                        {/* Sidebar Info */}
                        <div className="lg:col-span-4 space-y-10">
                            <div>
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-bold mb-6 border border-blue-100 uppercase tracking-widest">
                                    <Sparkles size={14} />
                                    Graduate Network
                                </div>
                                <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.1] font-display">
                                    Join the Digital <br />
                                    <span className="text-blue-600 font-display">Archive</span>
                                </h1>
                                <p className="mt-6 text-slate-500 font-medium text-lg leading-relaxed">
                                    Secure your academic legacy. Only verified alumni can access their permanent digital transcripts.
                                </p>
                            </div>

                            <div className="space-y-6">
                                <div className="p-6 rounded-[32px] bg-white border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                                    <div className="flex gap-5">
                                        <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center shrink-0 shadow-lg shadow-blue-200">
                                            <Shield className="text-white" size={24} />
                                        </div>
                                        <div>
                                            <p className="text-lg font-bold text-slate-900 font-display">Identity Security</p>
                                            <p className="text-sm text-slate-500 font-medium">Verified document ownership</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="p-6 rounded-[32px] bg-slate-900 shadow-xl">
                                    <div className="flex gap-5">
                                        <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center shrink-0 border border-white/20">
                                            <FileUp className="text-emerald-400" size={24} />
                                        </div>
                                        <div>
                                            <p className="text-lg font-bold text-white font-display">Permanent Access</p>
                                            <p className="text-sm text-slate-400 font-medium">Your records, forever available</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Registration Form */}
                        <div className="lg:col-span-8">
                            <div className="bg-white rounded-[40px] p-8 lg:p-12 border border-slate-100 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.05)]">
                                <form onSubmit={handleSubmit} className="space-y-12">
                                    {/* Personal Info Section */}
                                    <section>
                                        <div className="flex items-center gap-4 mb-8">
                                            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">1</div>
                                            <h3 className="text-2xl font-bold text-slate-900 font-display">Personal Profile</h3>
                                        </div>
                                        <div className="grid md:grid-cols-2 gap-6">
                                            <Input
                                                label="Full Legal Name"
                                                name="name"
                                                placeholder="As per records"
                                                value={formData.name}
                                                onChange={handleInputChange}
                                                required
                                                className="h-14 rounded-2xl font-medium"
                                            />
                                            <Input
                                                label="Email Address"
                                                type="email"
                                                name="email"
                                                placeholder="personal@email.com"
                                                value={formData.email}
                                                onChange={handleInputChange}
                                                required
                                                className="h-14 rounded-2xl font-medium"
                                            />
                                            <Input
                                                label="Mobile Number"
                                                name="phoneNumber"
                                                placeholder="+91"
                                                value={formData.phoneNumber}
                                                onChange={handleInputChange}
                                                required
                                                className="h-14 rounded-2xl font-medium"
                                            />
                                            <Input
                                                label="Date of Birth"
                                                type="date"
                                                name="dateOfBirth"
                                                value={formData.dateOfBirth}
                                                onChange={handleInputChange}
                                                required
                                                className="h-14 rounded-2xl font-medium"
                                            />
                                            <Input
                                                label="New Password"
                                                type="password"
                                                name="password"
                                                placeholder="Secure passphrase"
                                                value={formData.password}
                                                onChange={handleInputChange}
                                                required
                                                className="h-14 rounded-2xl font-medium"
                                            />
                                            <div className="md:col-span-2">
                                                <Input
                                                    label="Residential Address"
                                                    name="address"
                                                    placeholder="Current communication address"
                                                    value={formData.address}
                                                    onChange={handleInputChange}
                                                    required
                                                    className="h-14 rounded-2xl font-medium"
                                                />
                                            </div>
                                        </div>
                                    </section>

                                    {/* Academic Info Section */}
                                    <section>
                                        <div className="flex items-center gap-4 mb-8">
                                            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">2</div>
                                            <h3 className="text-2xl font-bold text-slate-900 font-display">Academic Heritage</h3>
                                        </div>
                                        <div className="grid md:grid-cols-2 gap-6">
                                            <Input
                                                label="Programme Title"
                                                name="programme"
                                                placeholder="e.g. B.Tech"
                                                value={formData.programme}
                                                onChange={handleInputChange}
                                                required
                                                className="h-14 rounded-2xl font-medium"
                                            />
                                            <Input
                                                label="Academic Department"
                                                name="department"
                                                placeholder="e.g. Mechanical"
                                                value={formData.department}
                                                onChange={handleInputChange}
                                                required
                                                className="h-14 rounded-2xl font-medium"
                                            />
                                            <Input
                                                label="Course Name"
                                                name="course"
                                                value={formData.course}
                                                onChange={handleInputChange}
                                                required
                                                className="h-14 rounded-2xl font-medium"
                                            />
                                            <Input
                                                label="Batch Duration"
                                                name="batch"
                                                placeholder="2018-2022"
                                                value={formData.batch}
                                                onChange={handleInputChange}
                                                required
                                                className="h-14 rounded-2xl font-medium"
                                            />
                                            <Input
                                                label="Official Roll Number"
                                                name="rollNo"
                                                value={formData.rollNo}
                                                onChange={handleInputChange}
                                                required
                                                className="h-14 rounded-2xl font-medium"
                                            />
                                            <Input
                                                label="Graduation Year"
                                                name="passoutYear"
                                                value={formData.passoutYear}
                                                onChange={handleInputChange}
                                                required
                                                className="h-14 rounded-2xl font-medium"
                                            />
                                            <div className="md:col-span-2">
                                                <Input
                                                    label="Institution Name"
                                                    name="college"
                                                    placeholder="Full university/college name"
                                                    value={formData.college}
                                                    onChange={handleInputChange}
                                                    required
                                                    className="h-14 rounded-2xl font-medium"
                                                />
                                            </div>
                                        </div>
                                    </section>

                                    {error && (
                                        <div className="bg-red-50 border border-red-100 text-red-600 px-6 py-4 rounded-2xl font-bold flex items-center gap-3">
                                            <div className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
                                            {error}
                                        </div>
                                    )}

                                    <Button type="submit" className="w-full h-16 text-xl font-bold rounded-2xl bg-blue-600 hover:bg-blue-700 shadow-2xl shadow-blue-500/20 transition-all group" disabled={isLoading}>
                                        {isLoading ? 'Verifying...' : (
                                            <>
                                                Initialize Registration
                                                <ArrowRight className="group-hover:translate-x-1 transition-transform" size={24} />
                                            </>
                                        )}
                                    </Button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AlumniRegistration;

