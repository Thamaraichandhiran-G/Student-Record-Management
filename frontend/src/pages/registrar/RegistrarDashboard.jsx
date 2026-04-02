
import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui';
import {
    Users,
    FileCheck,
    AlertCircle,
    TrendingUp,
    GraduationCap,
    Clock,
    ArrowRight,
    UserPlus,
    FileSearch,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { registrarAPI, authAPI } from '../../lib/api';

const RegistrarDashboard = () => {
    const [stats, setStats] = useState({
        studentCount: 0,
        pendingDocs: 0,
        graduatedCount: 1240, // Simulated for now
        alumniRequests: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [students, verifications, alumni, graduatedCount] = await Promise.all([
                    registrarAPI.getAllStudents(),
                    registrarAPI.getPendingVerifications(),
                    authAPI.getPendingAlumni(),
                    registrarAPI.getGraduatedCount()
                ]);

                setStats({
                    studentCount: students.length,
                    pendingDocs: verifications.length,
                    graduatedCount: graduatedCount,
                    alumniRequests: alumni.length
                });
            } catch (error) {
                console.error('Error fetching registrar dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const { studentCount, pendingDocs, graduatedCount, alumniRequests } = stats;

    const quickStats = [
        {
            label: 'Total Students',
            value: studentCount,
            change: '+5%',
            icon: Users,
            color: 'text-blue-600',
            bg: 'bg-blue-50'
        },
        {
            label: 'Pending Verifications',
            value: pendingDocs,
            change: '-2',
            icon: FileCheck,
            color: 'text-amber-600',
            bg: 'bg-amber-50'
        },
        {
            label: 'Alumni',
            value: graduatedCount,
            change: '+12%',
            icon: GraduationCap,
            color: 'text-emerald-600',
            bg: 'bg-emerald-50'
        },
        {
            label: 'Alumni Requests',
            value: alumniRequests,
            change: 'New',
            icon: UserPlus,
            color: 'text-purple-600',
            bg: 'bg-purple-50'
        },
    ];


    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
            {/* Header Section with ample spacing */}
            <header className="mb-12">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Registrar Command Center</h1>
                        <p className="text-lg text-slate-500 mt-3 max-w-2xl">
                            Comprehensive analysis of student lifecycle, academic records, and institutional data.
                        </p>
                    </div>
                    <div className="flex items-center gap-4 text-sm font-medium text-slate-400">
                        <span className="flex items-center gap-1.5">
                            <Clock size={16} /> Last updated: 11:34 AM
                        </span>
                    </div>
                </div>
            </header>

            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {quickStats.map((stat) => (
                    <Card key={stat.label} className="p-8 border-none shadow-sm hover:shadow-md transition-all duration-300">
                        <div className="flex items-start justify-between">
                            <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color}`}>
                                <stat.icon size={24} />
                            </div>
                            <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${stat.change.includes('+') ? 'bg-green-100 text-green-700' :
                                stat.change.includes('-') ? 'bg-amber-100 text-amber-700' :
                                    'bg-slate-100 text-slate-600'
                                }`}>
                                {stat.change}
                            </span>
                        </div>
                        <div className="mt-6">
                            <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">{stat.label}</p>
                            <h3 className="text-3xl font-bold text-slate-900 mt-2">{stat.value.toLocaleString()}</h3>
                        </div>
                    </Card>
                ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-10">
                {/* Main Actions Column */}
                <div className="space-y-10">
                    <div className="grid gap-8">
                        {/* Quick Access Tiles */}
                        <div className="bg-slate-900 rounded-[2rem] p-10 text-white flex flex-col justify-between min-h-[350px]">
                            <div>
                                <h4 className="text-3xl font-bold">New Intake</h4>
                                <p className="text-slate-300 mt-4 text-lg leading-relaxed">
                                    Prepare the system for the upcoming batch of students. Open registration portals and verify server loads.
                                </p>
                            </div>
                            <Link to="/registrar/alumni-requests">
                                <button className="mt-8 bg-white text-slate-900 px-8 py-4 rounded-xl font-bold text-base w-fit hover:bg-slate-100 transition-all flex items-center gap-3 shadow-lg shadow-black/20">
                                    <UserPlus size={22} /> Review Requests
                                </button>
                            </Link>
                        </div>

                        <div className="bg-blue-700 rounded-[2rem] p-10 text-white flex flex-col justify-between min-h-[350px] shadow-xl shadow-blue-900/10">
                            <div>
                                <h4 className="text-3xl font-bold">Audit Center</h4>
                                <p className="text-blue-50 mt-4 text-lg leading-relaxed">
                                    Compliance check for recent document submissions and record updates. Ensure all data follows institutional policy.
                                </p>
                            </div>
                            <button className="mt-8 bg-white text-blue-700 px-8 py-4 rounded-xl font-bold text-base w-fit hover:bg-blue-50 transition-all flex items-center gap-3 shadow-lg shadow-blue-900/20">
                                <FileSearch size={22} /> Start Audit
                            </button>
                        </div>
                    </div>
                </div>

                {/* Info Column */}
                <div className="space-y-10">
                    <Card className="p-10 border-none shadow-sm bg-gradient-to-br from-amber-50 to-orange-100 min-h-[300px] flex flex-col justify-center">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="p-3 bg-white/80 rounded-2xl shadow-sm">
                                <AlertCircle className="text-amber-600" size={28} />
                            </div>
                            <h4 className="text-2xl font-bold text-amber-900">System Priority</h4>
                        </div>
                        <p className="text-xl text-amber-900/80 leading-relaxed font-medium">
                            3 students have reported issues with document upload. Response time has increased by 15% in the last 2 hours.
                        </p>
                        <div className="mt-8 flex gap-3">
                            <span className="bg-amber-600 px-4 py-1.5 rounded-full text-xs font-bold text-white uppercase tracking-widest shadow-md">Optimization Required</span>
                        </div>
                    </Card>

                    <Card className="p-10 border-none shadow-sm flex flex-col justify-center min-h-[300px] bg-white">
                        <h4 className="text-2xl font-bold text-slate-900 mb-6">Quick Insights</h4>
                        <div className="space-y-4">
                            <p className="text-slate-600 leading-relaxed text-lg italic border-l-4 border-blue-500 pl-6 py-2">
                                "Institutional data shows a 12% increase in digital transcript requests compared to the previous semester."
                            </p>
                            <p className="text-sm text-slate-400 font-medium">— Semester Report, Jan 2024</p>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default RegistrarDashboard;
