import { useState, useEffect } from 'react';
import { Card, Button } from '../../components/ui';
import { ShieldCheck, Activity, Database, Users, Settings, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../lib/api';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        userCount: 0,
        auditCount: 0,
        dbLoad: 0,
        activeSessions: 0
    });
    const [auditLogs, setAuditLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAdminData = async () => {
            try {
                const [statsData, logs] = await Promise.all([
                    adminAPI.getDashboardStats(),
                    adminAPI.getAuditLogs()
                ]);
                setStats({
                    userCount: statsData.totalNodes || 0,
                    auditCount: statsData.auditLogCount || 0,
                    dbLoad: statsData.dbLoad || 0,
                    activeSessions: statsData.activeSessions || 0
                });
                setAuditLogs(logs.slice(0, 5));
            } catch (error) {
                console.error('Error fetching admin dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchAdminData();
        // Polling for real-time stats every 10 seconds
        const statsInterval = setInterval(fetchAdminData, 10000);
        return () => clearInterval(statsInterval);
    }, []);
    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <header className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">System Monitoring</h1>
                    <p className="text-slate-500 mt-1 font-medium">Real-time overview of ScholarVault infrastructure and activity.</p>
                </div>
                <div className="flex gap-3">
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-700 rounded-full text-xs font-bold border border-green-100 tracking-widest">
                        <Activity size={14} className="animate-pulse" />
                        System: Healthy
                    </div>
                </div>
            </header>

            {/* Stats Grid */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="p-6 border-0 shadow-lg shadow-slate-200/50 bg-white group hover:scale-[1.02] transition-transform">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 tracking-widest">Active Sessions</p>
                            <h3 className="text-3xl font-black text-slate-900 mt-2">{stats.activeSessions}</h3>
                            <p className="text-xs text-green-600 font-bold mt-1.5 flex items-center gap-1">
                                <Activity size={12} /> +12% from last hour
                            </p>
                        </div>
                        <div className="p-3 bg-primary-900/10 text-primary-900 rounded-2xl group-hover:bg-primary-900 group-hover:text-white transition-colors">
                            <Activity size={24} />
                        </div>
                    </div>
                </Card>

                <Card className="p-6 border-0 shadow-lg shadow-slate-200/50 bg-white group hover:scale-[1.02] transition-transform">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 tracking-widest">Audit Events</p>
                            <h3 className="text-3xl font-black text-slate-900 mt-2">{stats.auditCount.toLocaleString()}</h3>
                            <p className="text-xs text-slate-400 font-bold mt-1.5">Last 24 hours</p>
                        </div>
                        <div className="p-3 bg-purple-100 text-purple-600 rounded-2xl group-hover:bg-purple-600 group-hover:text-white transition-colors">
                            <ShieldCheck size={24} />
                        </div>
                    </div>
                </Card>

                <Card className="p-6 border-0 shadow-lg shadow-slate-200/50 bg-white group hover:scale-[1.02] transition-transform">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 tracking-widest">Registrations</p>
                            <h3 className="text-3xl font-black text-slate-900 mt-2">{stats.userCount}</h3>
                            <p className="text-xs text-blue-600 font-bold mt-1.5 flex items-center gap-1">
                                <Users size={12} /> Registered Roles
                            </p>
                        </div>
                        <div className="p-3 bg-blue-100 text-blue-600 rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
                            <Users size={24} />
                        </div>
                    </div>
                </Card>

                <Card className="p-6 border-0 shadow-lg shadow-slate-200/50 bg-white group hover:scale-[1.02] transition-transform">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 tracking-widest">Database Load</p>
                            <h3 className="text-3xl font-black text-slate-900 mt-2">{stats.dbLoad}%</h3>
                            <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3">
                                <div className="bg-amber-500 h-full rounded-full shadow-sm shadow-amber-500/50 transition-all duration-500" style={{ width: `${stats.dbLoad}%` }}></div>
                            </div>
                        </div>
                        <div className="p-3 bg-amber-100 text-amber-600 rounded-2xl group-hover:bg-amber-600 group-hover:text-white transition-colors">
                            <Database size={24} />
                        </div>
                    </div>
                </Card>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Recent Activities */}
                <Card className="lg:col-span-2 p-0 border-0 shadow-xl shadow-slate-200/40 bg-white overflow-hidden">
                    <div className="px-6 py-5 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
                        <h3 className="font-black text-slate-900 tracking-[0.15em] text-sm">System Audit Trail</h3>
                        <Link to="/admin/audit">
                            <Button variant="ghost" size="sm" className="text-primary-900 font-bold text-xs tracking-widest">Full Log <ArrowRight size={14} className="ml-1" /></Button>
                        </Link>
                    </div>
                    <div className="divide-y divide-slate-50">
                        {auditLogs.map((log) => (
                            <div key={log.id} className="px-6 py-4 flex justify-between items-center hover:bg-slate-50/50 transition-colors">
                                <div className="flex items-center gap-4">
                                    <div className={`p-2 rounded-lg ${log.role?.toUpperCase() === 'ADMIN' ? 'bg-purple-50 text-purple-600' : log.role?.toUpperCase() === 'REGISTRAR' ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-600'}`}>
                                        <Activity size={18} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-slate-900">{log.action}</p>
                                        <p className="text-[10px] text-slate-500 font-bold tracking-wider">by {log.user} • {log.timestamp}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded border border-slate-100">{log.ip || '—'}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>

                {/* Quick Shortcuts */}
                <div className="space-y-6">
                    <h3 className="font-black text-slate-900 tracking-[0.15em] text-sm ml-1">Administrative Actions</h3>

                    <Link to="/admin/users" className="block">
                        <Card className="p-5 border border-slate-100 hover:border-primary-900/20 hover:shadow-lg transition-all group active:scale-[0.98]">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-primary-900/5 text-primary-900 rounded-xl group-hover:bg-primary-900 group-hover:text-white transition-all">
                                    <Users size={20} />
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-900 text-sm">User Management</h4>
                                    <p className="text-xs text-slate-500 font-medium">Manage and roles & permissions</p>
                                </div>
                                <ArrowRight size={16} className="ml-auto text-slate-400 group-hover:text-primary-900 group-hover:translate-x-1 transition-all" />
                            </div>
                        </Card>
                    </Link>

                    <Link to="/admin/settings" className="block">
                        <Card className="p-5 border border-slate-100 hover:border-blue-900/20 hover:shadow-lg transition-all group active:scale-[0.98]">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-blue-50 text-blue-600 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-all">
                                    <Settings size={20} />
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-900 text-sm">Policy Configuration</h4>
                                    <p className="text-xs text-slate-500 font-medium">Academic years & course lists</p>
                                </div>
                                <ArrowRight size={16} className="ml-auto text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                            </div>
                        </Card>
                    </Link>

                    <Link to="/admin/audit" className="block">
                        <Card className="p-5 border border-slate-100 hover:border-purple-900/20 hover:shadow-lg transition-all group active:scale-[0.98]">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-purple-50 text-purple-600 rounded-xl group-hover:bg-purple-600 group-hover:text-white transition-all">
                                    <ShieldCheck size={20} />
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-900 text-sm">Compliance Logs</h4>
                                    <p className="text-xs text-slate-500 font-medium">Deep dive into access logs</p>
                                </div>
                                <ArrowRight size={16} className="ml-auto text-slate-400 group-hover:text-purple-600 group-hover:translate-x-1 transition-all" />
                            </div>
                        </Card>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
