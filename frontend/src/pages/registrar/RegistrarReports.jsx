import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui';
import { BarChart, PieChart, TrendingUp, Users, FileCheck, Loader2 } from 'lucide-react';
import { registrarAPI, adminAPI } from '../../lib/api';

const RegistrarReports = () => {
    const [stats, setStats] = useState(null);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const [demographics, deptList] = await Promise.all([
                    registrarAPI.getDemographicStats(),
                    adminAPI.getDepartments()
                ]);
                setStats(demographics);
                setDepartments(deptList);
            } catch (error) {
                console.error("Failed to fetch demographic stats:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    // Simulated Data for fallback or if null
    const yearDistribution = stats?.byYear ? Object.entries(stats.byYear).map(([label, count], index) => ({
        label,
        count,
        color: ['bg-blue-500', 'bg-indigo-500', 'bg-violet-500', 'bg-purple-500'][index % 4]
    })) : [];

    const departmentDistribution = departments.length > 0 ? departments.map((dept, index) => {
        const count = stats?.byDepartment?.[dept.deptName] || 0;
        return {
            label: dept.deptName,
            percentage: Math.round((count / (stats?.totalEnrollment || 1)) * 100),
            color: ['bg-emerald-500', 'bg-teal-500', 'bg-cyan-500', 'bg-sky-500', 'bg-blue-500', 'bg-indigo-500'][index % 6]
        };
    }).sort((a, b) => b.percentage - a.percentage) : (stats?.byDepartment ? Object.entries(stats.byDepartment).map(([label, count], index) => ({
        label,
        percentage: Math.round((count / (stats.totalEnrollment || 1)) * 100),
        color: ['bg-emerald-500', 'bg-teal-500', 'bg-cyan-500', 'bg-sky-500', 'bg-blue-500'][index % 5]
    })) : []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="animate-spin text-primary-600" size={48} />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-2xl font-bold text-slate-900">Reports & Analytics</h1>
                <p className="text-slate-500 text-sm">Demographic insights and operational metrics.</p>
            </header>

            {/* Key Metrics Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="p-6 flex items-center gap-4">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                        <Users size={24} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-slate-500">Total Enrollment</p>
                        <h3 className="text-2xl font-bold text-slate-900">{stats?.totalEnrollment || 0}</h3>
                        <p className="text-xs text-green-600 flex items-center mt-1">
                            <TrendingUp size={12} className="mr-1" /> +100% (New System)
                        </p>
                    </div>
                </Card>
                <Card className="p-6 flex items-center gap-4">
                    <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                        <FileCheck size={24} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-slate-500">Docs Verified</p>
                        <h3 className="text-2xl font-bold text-slate-900">892</h3>
                        <p className="text-xs text-slate-400 mt-1">Last 30 days</p>
                    </div>
                </Card>
                <Card className="p-6 flex items-center gap-4">
                    <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                        <PieChart size={24} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-slate-500">Pass Rate</p>
                        <h3 className="text-2xl font-bold text-slate-900">94.2%</h3>
                        <p className="text-xs text-green-600 flex items-center mt-1">
                            <TrendingUp size={12} className="mr-1" /> +1.5% vs last sem
                        </p>
                    </div>
                </Card>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                {/* Year Distribution Chart */}
                <Card className="p-6">
                    <h3 className="font-semibold text-slate-900 mb-6">Student Distribution by Year</h3>
                    <div className="space-y-4">
                        {yearDistribution.map((item) => (
                            <div key={item.label}>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="font-medium text-slate-700">{item.label}</span>
                                    <span className="text-slate-500">{item.count} students</span>
                                </div>
                                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                                    <div
                                        className={`h-full rounded-full ${item.color}`}
                                        style={{ width: `${(item.count / 500) * 100}%` }}
                                    ></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>

                {/* Department Distribution */}
                <Card className="p-6 form-group">
                    <h3 className="font-semibold text-slate-900 mb-6">Enrollment by Department</h3>
                    <div className="flex items-center justify-center p-4">
                        {/* Simple visual representation mimicking a pie chart legend/distribution */}
                        <div className="w-full space-y-4">
                            {departmentDistribution.map(dept => (
                                <div key={dept.label} className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-3 h-3 rounded-full ${dept.color}`}></div>
                                        <span className="text-sm font-medium text-slate-700">{dept.label}</span>
                                    </div>
                                    <span className="text-sm font-bold text-slate-900">{dept.percentage}%</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default RegistrarReports;
