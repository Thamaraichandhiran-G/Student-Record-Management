import { Link } from 'react-router-dom';
import logo from '../assets/logo1.jpg';
import heroVideo from '../assets/Graduate student with books.mp4';
import {
    GraduationCap,
    Shield,
    UserCheck,
    FolderUp,
    FileText,
    Building2,
    ClipboardList,
    LogIn,
    FileSignature,
    Headphones,
    Lock,
    KeyRound,
    History,
    Archive,
    ArrowRight,
    Star,
    CheckCircle2
} from 'lucide-react';
import { Button } from '../components/ui';
import Header from '../components/Header';

const LandingPage = () => {
    const features = [
        {
            icon: Shield,
            title: 'Secure Access (RBAC)',
            desc: 'Role-based login ensures only authorized users can view or manage records.'
        },
        {
            icon: UserCheck,
            title: 'Student Profile & Academic Timeline',
            desc: 'View complete personal details, enrollment history, and year-wise academic progress.'
        },
        {
            icon: FolderUp,
            title: 'Document Repository (Upload + Verify)',
            desc: 'Upload marksheets and certificates with verification status tracking.'
        },
        {
            icon: FileText,
            title: 'Transcript & Certificate Requests',
            desc: 'Request official transcripts and track progress from pending to dispatch.'
        },
        {
            icon: Building2,
            title: 'Registrar Record Management',
            desc: 'Search student database, update records, verify documents, and generate reports.'
        },
        {
            icon: ClipboardList,
            title: 'Admin Audit Logs & Compliance',
            desc: 'Track every access and modification for privacy and data security compliance.'
        }
    ];

    const steps = [
        { title: 'Login with role-based access', icon: KeyRound },
        { title: 'Manage Records (profile, documents, requests)', icon: FolderUp },
        { title: 'Verification & Processing by registrar', icon: UserCheck },
        { title: 'Download/Receive Certificates securely', icon: FileSignature }
    ];

    const stats = [
        { label: 'Total Students Archived', value: '25K+' },
        { label: 'Documents Stored Securely', value: '120K+' },
        { label: 'Requests Processed', value: '18K+' },
        { label: 'Verified Records', value: '15K+' }
    ];

    return (
        <div className="min-h-screen bg-white">
            <Header mode="landing" />

            {/* Refactored Hero Section */}
            <section className="relative min-h-[85vh] flex items-center bg-slate-50/50 overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
                    <div className="max-w-xl animate-in fade-in slide-in-from-left-8 duration-1000">
                        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 tracking-tight mb-6 leading-[1.05] font-display">
                            Secure Access to <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-emerald-600">Academic Records</span>
                        </h1>

                        <p className="text-lg lg:text-xl text-slate-600 mb-10 leading-relaxed font-medium">
                            Protecting institutional integrity through advanced encryption and real-time verification protocols.
                        </p>

                        <div className="space-y-4 mb-10">
                            {[
                                'End-to-end encrypted storage',
                                'Role-based access control',
                                'Real-time document verification'
                            ].map((text, i) => (
                                <div key={i} className="flex items-center gap-4 text-slate-700 font-bold text-sm lg:text-base">
                                    <div className="w-5 h-5 lg:w-6 lg:h-6 rounded-full bg-blue-100 flex items-center justify-center">
                                        <CheckCircle2 size={12} className="text-blue-600" />
                                    </div>
                                    {text}
                                </div>
                            ))}
                        </div>

                        <div className="flex flex-col sm:flex-row items-center gap-6">
                            <Link to="/login" className="w-full sm:w-auto">
                                <Button size="lg" className="btn-premium w-full sm:w-auto rounded-[24px] px-10 h-16 lg:h-18 text-base lg:text-lg font-bold bg-slate-950 text-white hover:bg-slate-900 shadow-2xl shadow-slate-900/20 group">
                                    Get Started Now
                                    <ArrowRight size={20} className="group-hover:translate-x-1.5 transition-transform" />
                                </Button>
                            </Link>
                            <Link to="/register-alumni" className="w-full sm:w-auto">
                                <Button variant="outline" size="lg" className="btn-premium w-full sm:w-auto rounded-[24px] px-10 h-16 lg:h-18 text-base lg:text-lg font-bold text-slate-900 border-slate-300 hover:bg-white glass-white transition-all shadow-lg">
                                    Register as Alumni
                                </Button>
                            </Link>
                        </div>
                    </div>

                    {/* Enlarged, Borderless Animation */}
                    <div className="hidden lg:flex relative justify-center items-center w-full">
                        <div className="relative w-full max-w-[550px] aspect-square animate-float">
                            <video
                                autoPlay
                                loop
                                muted
                                playsInline
                                className="w-[110%] h-[110%] object-contain -ml-5 -mt-5 mix-blend-multiply"
                            >
                                <source src={heroVideo} type="video/mp4" />
                            </video>
                        </div>

                        {/* Decorative Blobs */}
                        <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-64 h-64 bg-blue-200/40 blur-[100px] rounded-full animate-pulse z-[-1]" />
                        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-80 h-80 bg-emerald-200/30 blur-[120px] rounded-full animate-pulse delay-700 z-[-1]" />
                    </div>
                </div>
            </section>

            {/* Key Features Section */}
            <section className="py-12 lg:py-16 bg-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-blue-50/50 rounded-full blur-[120px] -mr-32 -mt-32" />
                <div className="absolute bottom-0 left-0 w-1/4 h-1/4 bg-emerald-50/50 rounded-full blur-[100px] -ml-20 -mb-20" />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
                    <div className="text-center mb-8 lg:mb-10">
                        <span className="text-blue-600 font-bold tracking-widest uppercase text-sm mb-2 block">Core Capabilities</span>
                        <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-3 font-display">Advanced Record Management</h2>
                        <p className="text-slate-500 max-w-2xl mx-auto text-base font-medium">
                            Our platform provides a comprehensive suite of tools for students, registrars, and institutional administrators.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {features.map((feature, idx) => (
                            <div
                                key={idx}
                                className="bg-white p-8 lg:p-10 rounded-[32px] border border-slate-100 hover:border-blue-200 transition-all duration-500 group hover:shadow-[0_20px_50px_rgba(8,112,184,0.08)] hover:-translate-y-2"
                            >
                                <div className="w-14 h-14 lg:w-16 lg:h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6 lg:mb-8 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500 transform group-hover:rotate-6">
                                    <feature.icon size={28} />
                                </div>
                                <h3 className="text-2xl font-bold text-slate-900 mb-4 font-display">{feature.title}</h3>
                                <p className="text-slate-500 leading-relaxed font-medium">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How It Works with Premium Cards */}
            <section className="py-10 lg:py-12 bg-slate-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-8 lg:mb-10">
                        <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-3 font-display">Seamless Workflow</h2>
                        <p className="text-slate-500 max-w-2xl mx-auto text-base font-medium">
                            A streamlined process designed for efficiency and absolute data integrity.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-4 gap-8">
                        {steps.map((step, idx) => (
                            <div
                                key={idx}
                                className="relative rounded-[32px] bg-white p-6 lg:p-8 border border-white shadow-sm hover:shadow-xl transition-all duration-500"
                            >
                                <div className="absolute -top-4 -left-4 w-10 h-10 bg-slate-900 text-white rounded-full flex items-center justify-center font-bold font-display shadow-lg">
                                    0{idx + 1}
                                </div>
                                <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-6">
                                    <step.icon size={24} />
                                </div>
                                <p className="text-lg font-bold text-slate-900 leading-snug font-display">{step.title}</p>
                                <div className="mt-4 flex items-center gap-2 text-emerald-500">
                                    <CheckCircle2 size={16} />
                                    <span className="text-xs font-bold uppercase tracking-wider">Verified</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-8 lg:py-10 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-gradient-to-r from-blue-50 to-emerald-50 border border-blue-100 rounded-[20px] lg:rounded-[24px] p-6 lg:p-8 relative overflow-hidden shadow-sm">
                        <div className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 sm:divide-x divide-blue-200/50">
                            {stats.map((stat, idx) => (
                                <div
                                    key={idx}
                                    className="text-center"
                                >
                                    <div className="text-3xl lg:text-4xl font-extrabold text-blue-700 mb-1 font-display">{stat.value}</div>
                                    <div className="text-slate-600 font-bold uppercase tracking-wider text-[10px] lg:text-xs">{stat.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>


            {/* Footer */}
            <footer className="bg-slate-950 text-white relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 via-emerald-400 to-blue-600" />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                    <div className="grid md:grid-cols-4 gap-16">
                        <div className="md:col-span-2">
                            <div className="flex items-center gap-3 mb-8">
                                <img src={logo} alt="ScholarVault" className="w-12 h-12 rounded-2xl object-cover ring-2 ring-white/10" />
                                <span className="font-bold text-3xl tracking-tight font-display">ScholarVault</span>
                            </div>
                            <p className="text-slate-400 leading-relaxed max-w-md text-lg font-medium">
                                Redefining institutional document management with secure, verified, and permanent digital archives.
                            </p>
                        </div>

                        <div>
                            <h4 className="font-bold text-white mb-6 uppercase tracking-widest text-xs">Resources</h4>
                            <ul className="space-y-4 text-slate-400 font-medium">
                                <li><a href="#" className="hover:text-blue-400 transition-colors">Documentation</a></li>
                                <li><a href="#" className="hover:text-blue-400 transition-colors">Privacy Shield</a></li>
                                <li><a href="#" className="hover:text-blue-400 transition-colors">Compliance</a></li>
                            </ul>
                        </div>

                        <div>
                            <h4 className="font-bold text-white mb-6 uppercase tracking-widest text-xs">Contact</h4>
                            <ul className="space-y-4 text-slate-400 font-medium">
                                <li><a href="mailto:support@kce.ac.in" className="hover:text-blue-400 transition-colors">support@kce.ac.in</a></li>
                                <li><Link to="/login" className="hover:text-blue-400 transition-colors">Portal Login</Link></li>
                                <li><Link to="/register-alumni" className="hover:text-blue-400 transition-colors">Alumni Registration</Link></li>
                            </ul>
                        </div>
                    </div>

                    <div className="mt-20 pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
                        <p className="text-slate-500 font-medium">© {new Date().getFullYear()} ScholarVault. Engineered for trust.</p>
                        <div className="flex gap-8 text-slate-500 font-medium">
                            <a href="#" className="hover:text-white transition-colors">Privacy</a>
                            <a href="#" className="hover:text-white transition-colors">Terms</a>
                            <a href="#" className="hover:text-white transition-colors">Status</a>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
