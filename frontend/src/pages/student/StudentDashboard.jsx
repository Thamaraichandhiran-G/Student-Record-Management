import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Card, Button, StatusBadge } from '../../components/ui';
import { Clock, FileText, Download, TrendingUp } from 'lucide-react';
import { documentAPI, transcriptAPI } from '../../lib/api';

const StudentDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [recentDocs, setRecentDocs] = useState([]);
    const [stats, setStats] = useState({
        totalDocs: 0,
        pendingRequests: 0,
        cgpa: user?.details?.cgpa || 0.00
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            if (!user?.id) return;
            try {
                const studentId = user.details?.studentId || user.details?.rollNo || user.id;
                const [docs, transcripts] = await Promise.all([
                    documentAPI.getDocuments(studentId),
                    transcriptAPI.getRequests(studentId)
                ]);

                setRecentDocs(docs.slice(0, 3));
                setStats({
                    totalDocs: docs.length,
                    pendingRequests: transcripts.filter(t => {
                        const s = t.status?.toUpperCase();
                        return s === 'PENDING' || s === 'PROCESSING';
                    }).length,
                    cgpa: user?.details?.cgpa || 0.00
                });
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [user]);

    if (loading) return <div className="flex items-center justify-center h-64">Loading Dashboard...</div>;

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Dashboard</h1>
                    <p className="text-slate-500 mt-1 font-medium italic">Welcome back, {user?.name}. Here's your academic overview.</p>
                </div>
                <div className="flex gap-2">
                    <Button onClick={() => navigate('/student/documents')} className="rounded-xl font-bold shadow-lg shadow-primary-500/10">View Documents</Button>
                </div>
            </header>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="p-6 border-0 shadow-xl shadow-slate-200/50 rounded-3xl group hover:scale-[1.02] transition-transform">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Documents</p>
                            <h3 className="text-3xl font-black text-slate-900 mt-2">{stats.totalDocs}</h3>
                        </div>
                        <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition-all">
                            <FileText size={24} />
                        </div>
                    </div>
                </Card>
                <Card className="p-6 border-0 shadow-xl shadow-slate-200/50 rounded-3xl group hover:scale-[1.02] transition-transform">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Pending Requests</p>
                            <h3 className="text-3xl font-black text-slate-900 mt-2">{stats.pendingRequests}</h3>
                        </div>
                        <div className="p-4 bg-amber-50 text-amber-600 rounded-2xl group-hover:bg-amber-600 group-hover:text-white transition-all">
                            <Clock size={24} />
                        </div>
                    </div>
                </Card>
                <Card className="p-6 border-0 shadow-xl shadow-slate-200/50 rounded-3xl group hover:scale-[1.02] transition-transform">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Academic CGPA</p>
                            <h3 className="text-3xl font-black text-slate-900 mt-2">{stats.cgpa || "N/A"}</h3>
                        </div>
                        <div className="p-4 bg-green-50 text-green-600 rounded-2xl group-hover:bg-green-600 group-hover:text-white transition-all">
                            <TrendingUp size={24} />
                        </div>
                    </div>
                </Card>
            </div>

            <div className="grid lg:grid-cols-5 gap-8">
                {/* Recent Activity */}
                <div className="lg:col-span-3 space-y-6">
                    <div className="flex items-center justify-between">
                        <h3 className="font-black text-slate-900 uppercase tracking-widest text-xs">Recent Documents</h3>
                        <Button variant="ghost" size="sm" onClick={() => navigate('/student/documents')} className="text-primary-600 font-bold hover:bg-primary-50 rounded-xl">View All</Button>
                    </div>
                    <div className="space-y-4">
                        {recentDocs.length > 0 ? (
                            recentDocs.map(doc => (
                                <div key={doc.id} className="flex items-center justify-between p-5 rounded-3xl bg-white border border-slate-100 hover:border-blue-200 shadow-sm hover:shadow-md transition-all group">
                                    <div className="flex items-center gap-5">
                                        <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-primary-600 group-hover:scale-110 transition-transform">
                                            <FileText size={22} />
                                        </div>
                                        <div>
                                            <h4 className="font-black text-slate-900 text-sm">{doc.documentTitle || doc.fileName}</h4>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                                                {new Date(doc.uploadedAt).toLocaleDateString(undefined, { dateStyle: 'long' })}
                                            </p>
                                        </div>
                                    </div>
                                    <StatusBadge status={doc.verificationStatus || doc.status} />
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-12 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                                <p className="text-slate-400 text-sm font-medium italic">No documents uploaded yet.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="lg:col-span-2 space-y-6">
                    <h3 className="font-black text-slate-900 uppercase tracking-widest text-xs">Quick Actions</h3>
                    <Card className="p-8 border-0 shadow-2xl shadow-slate-200/50 rounded-3xl">
                        <div className="grid grid-cols-1 gap-6">
                            <div
                                onClick={() => navigate('/student/transcript')}
                                className="p-6 rounded-2xl border border-slate-100 bg-slate-50 hover:border-primary-500 hover:bg-white transition-all cursor-pointer group flex items-center gap-6"
                            >
                                <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-2xl flex items-center justify-center group-hover:bg-primary-600 group-hover:text-white transition-all">
                                    <FileText size={24} />
                                </div>
                                <div>
                                    <p className="text-sm font-black text-slate-900 uppercase tracking-tight">Request Transcript</p>
                                    <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">Official certificates</p>
                                </div>
                            </div>
                            <div
                                onClick={() => navigate('/student/documents')}
                                className="p-6 rounded-2xl border border-slate-100 bg-slate-50 hover:border-primary-500 hover:bg-white transition-all cursor-pointer group flex items-center gap-6"
                            >
                                <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-2xl flex items-center justify-center group-hover:bg-primary-600 group-hover:text-white transition-all">
                                    <Download size={24} />
                                </div>
                                <div>
                                    <p className="text-sm font-black text-slate-900 uppercase tracking-tight">Upload Document</p>
                                    <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">Secure archive</p>
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default StudentDashboard;
