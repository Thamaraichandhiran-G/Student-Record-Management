import { useState, useEffect } from 'react';
import { Card, Button, Table, TableHeader, TableBody, TableHead, TableRow, TableCell, Input } from '../../components/ui';
import Modal from '../../components/ui/Modal';
import { registrarAPI, adminAPI, authAPI } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { Users, UserPlus, Search, Filter, Mail, Shield, Trash2, Edit2, ShieldCheck, ShieldAlert, Plus, X, Check, ChevronDown } from 'lucide-react';
import { cn } from '../../lib/utils';

const ManageUsers = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [users, setUsers] = useState([]);
    const [filterRole, setFilterRole] = useState('ALL');
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [stats, setStats] = useState({ totalNodes: 0, registrars: 0, alumni: 0, students: 0, admins: 0 });
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: '', avatar: '' });
    const [roles, setRoles] = useState([]);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, id: null, label: '' });
    const { showToast } = useToast();

    // Student Wizard State
    const [currentStep, setCurrentStep] = useState(1);
    const [departments, setDepartments] = useState([]);
    const [batches, setBatches] = useState([]);
    const [allCourses, setAllCourses] = useState([]);
    const [academicHistory, setAcademicHistory] = useState([]);
    const [generatedCreds, setGeneratedCreds] = useState(null);
    const [formData, setFormData] = useState({
        name: '', rollNo: '', email: '', password: '', department: '', year: '1st Year',
        dob: '', phone: '', address: '', batch: '', semester: '1', section: '', tutor: '', cgpa: '0.00'
    });

    const getLetterGrade = (gp) => {
        const point = parseFloat(gp);
        if (isNaN(point)) return '-';
        if (point >= 10.0) return 'O';
        if (point >= 9.0) return 'A+';
        if (point >= 8.0) return 'A';
        if (point >= 7.0) return 'B+';
        if (point >= 6.0) return 'B';
        if (point >= 5.0) return 'C';
        if (point >= 4.0) return 'P';
        return 'F';
    };

    const resetForm = () => {
        setNewUser({ name: '', email: '', password: '', role: roles.length > 0 ? roles[0] : 'STUDENT', avatar: '' });
        setFormData({
            name: '', rollNo: '', email: '', password: '', department: departments[0]?.deptName || '',
            year: '1st Year', dob: '', phone: '', address: '', batch: batches[0]?.yearLabel || '',
            semester: '1', section: '', tutor: '', cgpa: '0.00'
        });
        setAcademicHistory([]);
        setCurrentStep(1);
        setEditingItem(null);
        setIsModalOpen(false);
        setGeneratedCreds(null);
    };

    const fetchData = async () => {
        try {
            const [userData, statsData, rolesData, deptData, batchData, coursesData] = await Promise.all([
                adminAPI.getAllUsers(),
                adminAPI.getDashboardStats(),
                authAPI.getRoles().catch(() => []),
                adminAPI.getDepartments(),
                adminAPI.getBatches(),
                adminAPI.getCourses()
            ]);
            setUsers(userData);
            setStats(statsData);
            setRoles(rolesData);
            setDepartments(deptData);
            setBatches(batchData);
            setAllCourses(coursesData);

            // Set default role for new user if roles are available
            if (rolesData.length > 0) {
                setNewUser(prev => ({ ...prev, role: rolesData[0] }));
            }
        } catch (error) {
            console.error('Error fetching data:', error);
            showToast('Failed to load user management data. Please try again.', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const filteredUsers = users.filter(user => {
        const matchesSearch = (user.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
            (user.email?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
            (user.role?.toLowerCase() || '').includes(searchTerm.toLowerCase());

        const matchesRole = filterRole === 'ALL' || user.role?.toUpperCase() === filterRole;

        return matchesSearch && matchesRole;
    });

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        try {
            const isWizardRole = newUser.role === 'STUDENT' || newUser.role === 'ALUMNI';
            if (isWizardRole && !editingItem) {
                // Use Student Registration Logic
                const newStudent = {
                    studentId: formData.rollNo,
                    name: formData.name,
                    email: formData.email,
                    dateOfBirth: formData.dob,
                    phone: formData.phone,
                    address: formData.address,
                    programme: 'B.TECH',
                    department: formData.department,
                    batch: formData.batch,
                    semester: formData.semester,
                    section: formData.section,
                    tutor: formData.tutor,
                    currentYear: newUser.role === 'ALUMNI' ? 'Graduated' : formData.year,
                    cgpa: formData.cgpa,
                    status: newUser.role === 'ALUMNI' ? 'ALUMNI' : 'ACTIVE',
                    role: 'STUDENT', // Both use STUDENT role for permissions
                    academicHistory: academicHistory.map(record => ({
                        ...record,
                        courses: record.courses.map(c => ({
                            ...c,
                            credits: parseInt(c.credits) || 0,
                            gradePoint: parseFloat(c.gradePoint) || 0.0
                        }))
                    })),
                    personalDetails: {
                        rollNo: formData.rollNo,
                        password: formData.password || formData.rollNo
                    }
                };
                const response = await registrarAPI.createStudent(newStudent);
                setGeneratedCreds({
                    username: newStudent.email,
                    password: newStudent.personalDetails.password,
                    rollNo: newStudent.studentId,
                    type: newUser.role
                });
                showToast(`${newUser.role === 'ALUMNI' ? 'Alumni' : 'Student'} registered successfully!`, 'success');
            } else {
                // Standard User Logic (Admin/Registrar/Alumni)
                const userPayload = {
                    name: newUser.name,
                    email: newUser.email,
                    password: newUser.password,
                    role: newUser.role
                };

                if (editingItem) {
                    await adminAPI.updateUser(editingItem.id, userPayload);
                    showToast('User updated successfully!', 'success');
                    resetForm();
                } else {
                    await adminAPI.addUser(userPayload);
                    showToast('User created successfully!', 'success');
                    resetForm();
                }
            }
            fetchData();
        } catch (error) {
            console.error('Error saving user:', error);
            const errorMsg = error.response?.data?.message || 'Failed to save user. Check if Email/RollNo exists.';
            showToast(errorMsg, 'error');
        }
    };

    const handleEdit = (user) => {
        setEditingItem(user);
        setNewUser({
            name: user.name || '',
            email: user.email || '',
            password: '', // Keep password empty for security, only update if provided
            role: user.role || 'STUDENT',
            avatar: user.avatar || ''
        });
        setIsModalOpen(true);
    };

    const initiationDeletion = (id, label) => {
        setDeleteConfirm({ isOpen: true, id, label });
    };

    const executeDelete = async () => {
        try {
            await adminAPI.deleteUser(deleteConfirm.id);
            showToast('User deleted successfully.', 'success');
            fetchData();
        } catch (error) {
            console.error('Error deleting user:', error);
            showToast('Failed to delete user.', 'error');
        } finally {
            setDeleteConfirm({ isOpen: false, id: null, label: '' });
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-slate-200 pb-8">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">Access Command</h1>
                    <p className="text-slate-500 mt-2 font-bold tracking-widest text-[11px] flex items-center gap-2">
                        <ShieldCheck size={14} className="text-primary-900" /> Identity & Access Management (IAM)
                    </p>
                </div>
                <div className="flex gap-3">
                    <Button
                        onClick={() => {
                            setEditingItem(null);
                            setNewUser({ name: '', email: '', password: '', role: roles.length > 0 ? roles[0] : 'STUDENT', avatar: '' });
                            setFormData({
                                ...formData,
                                department: departments[0]?.deptName || '',
                                batch: batches[0]?.yearLabel || ''
                            });
                            setIsModalOpen(true);
                            setCurrentStep(1);
                        }}
                        className="bg-[#083344] hover:bg-[#164e63] font-black tracking-widest text-[10px] h-12 px-8 rounded-2xl shadow-xl shadow-primary-900/20 active:scale-95 transition-all"
                    >
                        <UserPlus size={18} className="mr-2" /> New User
                    </Button>
                </div>
            </header>

            <div className="grid lg:grid-cols-4 gap-6">
                {/* User Stats Card */}
                <Card className="p-6 border-0 shadow-xl bg-white flex items-center gap-5 rounded-3xl group hover:scale-[1.02] transition-transform">
                    <div className="w-14 h-14 bg-primary-900/5 text-primary-900 rounded-2xl flex items-center justify-center group-hover:bg-primary-900 group-hover:text-white transition-all">
                        <Users size={28} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 tracking-widest leading-none">Total Nodes</p>
                        <h4 className="text-2xl font-black text-slate-900 mt-2">{stats.totalNodes || 0}</h4>
                    </div>
                </Card>
                <Card className="p-6 border-0 shadow-xl bg-white flex items-center gap-5 rounded-3xl group hover:scale-[1.02] transition-transform">
                    <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all">
                        <ShieldCheck size={28} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 tracking-widest leading-none">Registrars</p>
                        <h4 className="text-2xl font-black text-slate-900 mt-2">{stats.registrars || 0}</h4>
                    </div>
                </Card>
                <Card className="p-6 border-0 shadow-xl bg-white flex items-center gap-5 rounded-3xl group hover:scale-[1.02] transition-transform">
                    <div className="w-14 h-14 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center group-hover:bg-purple-600 group-hover:text-white transition-all">
                        <Users size={28} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 tracking-widest leading-none">Alumni</p>
                        <h4 className="text-2xl font-black text-slate-900 mt-2">{stats.alumni || 0}</h4>
                    </div>
                </Card>
                <Card className="p-6 border-0 shadow-xl bg-white flex items-center gap-5 rounded-3xl group hover:scale-[1.02] transition-transform">
                    <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center group-hover:bg-amber-600 group-hover:text-white transition-all">
                        <ShieldAlert size={28} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 tracking-widest leading-none">Students</p>
                        <h4 className="text-2xl font-black text-slate-900 mt-2">{stats.students || 0}</h4>
                    </div>
                </Card>
            </div>

            <Card className="p-0 border-0 shadow-2xl shadow-slate-200/50 bg-white overflow-hidden rounded-3xl">
                <div className="p-8 border-b border-slate-50 bg-slate-50/20 flex flex-col md:flex-row gap-6 items-center">
                    <div className="relative flex-1 w-full">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                        <Input
                            placeholder="Universal search by identity, email, or role..."
                            className="pl-14 h-14 bg-white border-slate-200 rounded-2xl focus:ring-primary-900/10 focus:border-primary-900 font-bold tracking-tight text-slate-700"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="relative w-full md:w-auto">
                        <Button
                            variant="secondary"
                            onClick={() => setIsFilterOpen(!isFilterOpen)}
                            className={cn(
                                "w-full md:w-auto h-14 px-8 rounded-2xl font-black tracking-widest text-[11px] border-slate-200 shadow-sm active:scale-95 transition-all flex items-center justify-between gap-4",
                                filterRole !== 'ALL' && "bg-slate-900 text-white border-slate-900 hover:bg-slate-800"
                            )}
                        >
                            <div className="flex items-center">
                                <Filter size={16} className="mr-2" />
                                {filterRole === 'ALL' ? 'REFINE VIEW' : `SCOPE: ${filterRole}`}
                            </div>
                            <ChevronDown size={14} className={cn("transition-transform duration-300", isFilterOpen && "rotate-180")} />
                        </Button>

                        {isFilterOpen && (
                            <>
                                <div className="fixed inset-0 z-40" onClick={() => setIsFilterOpen(false)}></div>
                                <div className="absolute right-0 top-16 w-56 bg-white border border-slate-200 rounded-3xl shadow-2xl z-50 p-2.5 animate-in fade-in zoom-in-95 duration-200 outline-none">
                                    <p className="px-4 py-2 text-[9px] font-black text-slate-400 tracking-[0.2em] border-b border-slate-50 mb-1">SYSTEM SCOPE</p>
                                    {['ALL', 'ADMIN', 'REGISTRAR', 'ALUMNI', 'STUDENT'].map((role) => (
                                        <button
                                            key={role}
                                            onClick={() => {
                                                setFilterRole(role);
                                                setIsFilterOpen(false);
                                            }}
                                            className={cn(
                                                "w-full text-left px-5 py-3 rounded-2xl text-[10px] font-black tracking-widest transition-all mb-0.5 last:mb-0 flex items-center justify-between",
                                                filterRole === role
                                                    ? "bg-primary-900 text-white shadow-lg shadow-primary-900/20"
                                                    : "hover:bg-slate-50 text-slate-600 hover:text-slate-900"
                                            )}
                                        >
                                            {role}
                                            {filterRole === role && <Check size={12} />}
                                        </button>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader className="bg-slate-50/50">
                            <TableHead className="px-8 py-5 font-black tracking-widest text-[10px] text-slate-400">Master Identity</TableHead>
                            <TableHead className="px-8 py-5 font-black tracking-widest text-[10px] text-slate-400">System Credentials</TableHead>
                            <TableHead className="px-8 py-5 font-black tracking-widest text-[10px] text-slate-400">Governance Role</TableHead>
                            <TableHead className="px-8 py-5 font-black tracking-widest text-[10px] text-slate-400">Status</TableHead>
                            <TableHead className="px-8 py-5 font-black tracking-widest text-[10px] text-slate-400">Approval</TableHead>
                            <TableHead className="px-8 py-5 text-right font-black tracking-widest text-[10px] text-slate-400">Management</TableHead>
                        </TableHeader>
                        <TableBody>
                            {filteredUsers.map((user) => (
                                <TableRow key={user.id} className="hover:bg-slate-50/50 transition-colors group">
                                    <TableCell className="px-8 py-5">
                                        <div className="flex items-center gap-4">
                                            <div className="relative">
                                                <img src={user.avatar || 'https://img.freepik.com/premium-vector/technology-concept-vector-illustration-featuring-consulting-design-flat-style-elements_1226483-4088.jpg?semt=ais_hybrid&w=740&q=80'} alt="" className="w-12 h-12 rounded-2xl object-cover border-2 border-slate-100 shadow-md transform group-hover:scale-110 transition-transform" />
                                                <div className={`absolute -bottom-1 -right-1 w-4 h-4 border-2 border-white rounded-full shadow-lg ${user.accountStatus === 'ACTIVE' ? 'bg-green-500' : 'bg-slate-300'}`}></div>
                                            </div>
                                            <div>
                                                <p className="font-black text-slate-900 text-sm tracking-tight">{user.name || 'N/A'}</p>
                                                <p className="text-[10px] text-slate-400 font-bold tracking-[0.15em]">ID: {user.id}</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="px-8 py-5">
                                        <div className="flex items-center gap-2.5 text-slate-600 font-bold text-xs">
                                            <Mail size={14} className="text-primary-900/40" />
                                            {user.email}
                                        </div>
                                    </TableCell>
                                    <TableCell className="px-8 py-5">
                                        <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black tracking-widest border shadow-sm ${user.role?.toUpperCase() === 'ADMIN' ? 'bg-purple-50 text-purple-700 border-purple-100' :
                                            user.role?.toUpperCase() === 'REGISTRAR' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                                                'bg-slate-50 text-slate-600 border-slate-100'
                                            }`}>
                                            {user.role}
                                        </span>
                                    </TableCell>
                                    <TableCell className="px-8 py-5">
                                        <span className={`px-3 py-1 rounded-lg text-[10px] font-bold tracking-wider ${user.accountStatus === 'ACTIVE' ? 'bg-green-50 text-green-700' :
                                            user.accountStatus === 'PENDING' ? 'bg-amber-50 text-amber-700' :
                                                'bg-red-50 text-red-700'
                                            }`}>
                                            {user.accountStatus || 'UNKNOWN'}
                                        </span>
                                    </TableCell>
                                    <TableCell className="px-8 py-5">
                                        <span className={`px-3 py-1 rounded-lg text-[10px] font-bold tracking-wider ${user.isApproved ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-500'
                                            }`}>
                                            {user.isApproved ? 'VERIFIED' : 'UNVERIFIED'}
                                        </span>
                                    </TableCell>
                                    <TableCell className="px-8 py-5 text-right">
                                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Button onClick={() => handleEdit(user)} variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-slate-400 hover:text-blue-600 hover:bg-blue-50">
                                                <Edit2 size={16} />
                                            </Button>
                                            <Button onClick={() => initiationDeletion(user.id, user.name || user.email)} variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50">
                                                <Trash2 size={16} />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>

                <div className="px-8 py-5 bg-slate-50/50 border-t border-slate-50 flex justify-between items-center">
                    <p className="text-[10px] font-black text-slate-400 tracking-widest">Active System Nodes: {filteredUsers.length}</p>
                    <div className="flex gap-2">
                        <Button variant="secondary" size="sm" disabled className="px-4 py-2 rounded-xl text-[10px] font-black tracking-widest">Back</Button>
                        <Button variant="secondary" size="sm" disabled className="px-4 py-2 rounded-xl text-[10px] font-black tracking-widest">Next</Button>
                    </div>
                </div>
            </Card>

            <Modal
                isOpen={isModalOpen}
                onClose={resetForm}
                title={editingItem ? "Edit User Permissions" : (newUser.role === 'ALUMNI' ? "Register New Alumni" : (newUser.role === 'STUDENT' ? "Register New Student" : "New User Master Record"))}
                footer={!generatedCreds && (
                    <div className="flex gap-3 w-full">
                        <Button
                            variant="ghost"
                            onClick={resetForm}
                            className="flex-1 font-black tracking-widest text-[10px] h-11 rounded-xl"
                        >
                            CANCEL
                        </Button>
                        {(newUser.role === 'STUDENT' || newUser.role === 'ALUMNI') && !editingItem ? (
                            <>
                                {currentStep === 2 && (
                                    <Button type="button" variant="secondary" onClick={() => setCurrentStep(1)} className="flex-1 font-black tracking-widest text-[10px] h-11 rounded-xl">PREVIOUS</Button>
                                )}
                                {currentStep === 1 ? (
                                    <Button
                                        type="button"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            if (!formData.name || !formData.email || !formData.rollNo || !formData.department) {
                                                showToast("Fill Name, Email, Roll No and Department", "error");
                                                return;
                                            }
                                            setCurrentStep(2);
                                        }}
                                        className="flex-2 bg-primary-900 hover:bg-primary-950 font-black tracking-widest text-[10px] h-11 rounded-xl shadow-lg"
                                    >
                                        NEXT: ACADEMIC DATA
                                    </Button>
                                ) : (
                                    <Button
                                        onClick={handleSubmit}
                                        className="flex-2 bg-[#083344] hover:bg-[#164e63] font-black tracking-widest text-[10px] h-11 rounded-xl shadow-lg"
                                    >
                                        COMPLETE REGISTRATION
                                    </Button>
                                )}
                            </>
                        ) : (
                            <Button
                                onClick={handleSubmit}
                                className="flex-1 bg-[#083344] hover:bg-[#164e63] font-black tracking-widest text-[10px] h-11 rounded-xl shadow-lg"
                            >
                                {editingItem ? 'UPDATE IDENTITY' : 'CREATE USER'}
                            </Button>
                        )}
                    </div>
                )}
            >
                {generatedCreds ? (
                    <div className="text-center space-y-6 py-4 animate-in zoom-in-95 duration-300">
                        <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto"><Check size={32} /></div>
                        <h2 className="text-xl font-bold text-slate-900">{generatedCreds.type === 'ALUMNI' ? 'Alumni' : 'Student'} Registered!</h2>
                        <div className="bg-slate-50 rounded-xl p-4 text-left border border-slate-200 space-y-3">
                            <div className="flex justify-between"><span className="text-xs font-bold text-slate-500 uppercase tracking-tighter">Email/Username</span><span className="font-black text-slate-900 text-sm">{generatedCreds.username}</span></div>
                            <div className="flex justify-between"><span className="text-xs font-bold text-slate-500 uppercase tracking-tighter">Default Password</span><span className="font-black text-primary-600 text-sm">{generatedCreds.password}</span></div>
                            <div className="flex justify-between"><span className="text-xs font-bold text-slate-500 uppercase tracking-tighter">Roll Number</span><span className="font-black text-slate-900 text-sm">{generatedCreds.rollNo}</span></div>
                        </div>
                        <Button onClick={resetForm} className="w-full h-12 rounded-2xl bg-primary-900 font-black tracking-[0.2em] text-[10px]">DONE</Button>
                    </div>
                ) : (
                    <form className="space-y-5 max-h-[70vh] overflow-y-auto pr-2 px-1">
                        <div className="space-y-4">
                            <label className="text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase px-1">Governance Role</label>
                            <select
                                className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-900/20 transition-all font-bold text-slate-600 shadow-sm"
                                value={newUser.role}
                                onChange={(e) => {
                                    const role = e.target.value;
                                    setNewUser({ ...newUser, role });
                                    if (role === 'STUDENT' || role === 'ALUMNI') {
                                        setCurrentStep(1);
                                        if (role === 'ALUMNI') {
                                            setFormData(prev => ({ ...prev, semester: '8', year: 'Graduated' }));
                                        } else {
                                            setFormData(prev => ({ ...prev, semester: '1', year: '1st Year' }));
                                        }
                                    }
                                }}
                            >
                                {roles.map(r => <option key={r} value={r}>{r}</option>)}
                            </select>
                        </div>

                        {((newUser.role === 'STUDENT' || newUser.role === 'ALUMNI') && !editingItem) ? (
                            /* STUDENT WIZARD */
                            <div className="space-y-6 animate-in fade-in duration-300">
                                <div className="flex items-center gap-4 mb-2">
                                    <div className={`flex-1 h-1.5 rounded-full ${currentStep >= 1 ? 'bg-primary-900' : 'bg-slate-100'}`}></div>
                                    <div className={`flex-1 h-1.5 rounded-full ${currentStep >= 2 ? 'bg-primary-900' : 'bg-slate-100'}`}></div>
                                </div>

                                {currentStep === 1 ? (
                                    <div className="space-y-5 animate-in slide-in-from-right-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <Input label="Full Name" required value={formData.name} onChange={(e) => {
                                                setFormData({ ...formData, name: e.target.value });
                                                setNewUser({ ...newUser, name: e.target.value });
                                            }} />
                                            <Input label="College Email" type="email" required value={formData.email} onChange={(e) => {
                                                setFormData({ ...formData, email: e.target.value });
                                                setNewUser({ ...newUser, email: e.target.value });
                                            }} />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <Input label="Roll Number" required value={formData.rollNo} onChange={(e) => setFormData({ ...formData, rollNo: e.target.value })} />
                                            <div className="space-y-1.5">
                                                <label className="text-sm font-medium text-slate-700">Department</label>
                                                <select className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-slate-50 text-sm" value={formData.department} onChange={(e) => setFormData({ ...formData, department: e.target.value })}>
                                                    <option value="">Select Dept</option>
                                                    {departments.map(d => <option key={d.id} value={d.deptName}>{d.deptName}</option>)}
                                                </select>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-1.5">
                                                <label className="text-sm font-medium text-slate-700">Batch</label>
                                                <select className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-slate-50 text-sm" value={formData.batch} onChange={(e) => setFormData({ ...formData, batch: e.target.value })}>
                                                    <option value="">Select Batch</option>
                                                    {batches.map(b => <option key={b.id} value={b.yearLabel}>{b.yearLabel}</option>)}
                                                </select>
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-sm font-medium text-slate-700">Semester</label>
                                                <select className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-slate-50 text-sm" value={formData.semester} onChange={(e) => setFormData({ ...formData, semester: e.target.value })}>
                                                    {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={s}>{s}</option>)}
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-5 animate-in slide-in-from-right-4">
                                        <div className="flex justify-between items-center">
                                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Previous Academic History</h3>
                                            {academicHistory.length < (newUser.role === 'ALUMNI' ? 8 : parseInt(formData.semester)) && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 text-[10px] font-bold text-primary-900 hover:bg-primary-50"
                                                    onClick={() => {
                                                        const nextSem = academicHistory.length + 1;
                                                        const newRecord = {
                                                            semester: nextSem.toString(),
                                                            academicYear: formData.batch,
                                                            gpa: '0.00',
                                                            courses: []
                                                        };
                                                        setAcademicHistory([...academicHistory, newRecord]);
                                                    }}
                                                >
                                                    <Plus size={14} className="mr-1" /> Add Semester {academicHistory.length + 1}
                                                </Button>
                                            )}
                                        </div>

                                        <div className="space-y-4">
                                            {academicHistory.length === 0 ? (
                                                <div className="p-8 text-center border-2 border-dashed border-slate-100 rounded-2xl">
                                                    <p className="text-sm text-slate-500 mb-2 font-medium">No academic history records added.</p>
                                                    <p className="text-[10px] text-slate-400 font-bold italic">Optional: Add results for previously completed semesters.</p>
                                                </div>
                                            ) : (
                                                academicHistory.map((record, index) => (
                                                    <div key={index} className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm relative">
                                                        {index === academicHistory.length - 1 && (
                                                            <button type="button" className="absolute top-3 right-3 text-slate-300 hover:text-red-500" onClick={() => setAcademicHistory(academicHistory.filter((_, i) => i !== index))}><Plus size={14} className="rotate-45" /></button>
                                                        )}
                                                        <div className="grid grid-cols-2 gap-3 mb-3">
                                                            <div className="px-3 py-2 bg-slate-50 rounded-lg text-[10px] font-black text-primary-900 border border-primary-50">SEMESTER {record.semester}</div>
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-[10px] font-black text-slate-400">GPA:</span>
                                                                <input type="text" className="w-16 bg-slate-50 border-none text-[10px] font-black p-1 rounded" value={record.gpa} onChange={(e) => {
                                                                    const updated = [...academicHistory];
                                                                    updated[index].gpa = e.target.value;
                                                                    setAcademicHistory(updated);
                                                                }} />
                                                            </div>
                                                        </div>

                                                        <select className="w-full text-[10px] p-2 bg-slate-50 border-none rounded-lg font-bold text-slate-600 mb-2" onChange={(e) => {
                                                            if (!e.target.value) return;
                                                            const [code, name, credits] = e.target.value.split('|');
                                                            const updated = [...academicHistory];
                                                            if (!updated[index].courses.some(c => c.courseCode === code)) {
                                                                updated[index].courses.push({ courseCode: code, courseName: name, credits: parseInt(credits), gradePoint: 0.0, letterGrade: 'A' });
                                                                setAcademicHistory(updated);
                                                            }
                                                            e.target.value = "";
                                                        }}>
                                                            <option value="">Add a course...</option>
                                                            {allCourses.filter(c => {
                                                                const studentDept = (formData.department || "").toLowerCase().trim();
                                                                const courseDept = (c.department?.deptName || "").toLowerCase().trim();
                                                                const deptMatch = courseDept.includes(studentDept) || studentDept.includes(courseDept);
                                                                const semMatch = !c.semester || c.semester === parseInt(record.semester);
                                                                return deptMatch && semMatch;
                                                            }).map(c => <option key={c.id} value={`${c.courseCode}|${c.courseName}|${c.credits}`}>{c.courseCode} - {c.courseName} ({c.credits} Cr)</option>)}
                                                        </select>

                                                        <div className="space-y-1.5">
                                                            {record.courses.map((c, cIdx) => (
                                                                <div key={cIdx} className="flex items-center justify-between text-[10px] bg-slate-50/50 p-2 rounded-lg group">
                                                                    <span className="font-bold text-slate-700 w-16">{c.courseCode}</span>
                                                                    <input type="text" className="w-12 bg-transparent text-center font-black" value={c.gradePoint} onChange={(e) => {
                                                                        const updated = [...academicHistory];
                                                                        const val = e.target.value;
                                                                        updated[index].courses[cIdx].gradePoint = val;
                                                                        updated[index].courses[cIdx].letterGrade = getLetterGrade(val);
                                                                        setAcademicHistory(updated);
                                                                    }} />
                                                                    <span className="px-2 py-0.5 bg-primary-100 text-primary-700 rounded-md font-black">{c.letterGrade || getLetterGrade(c.gradePoint)}</span>
                                                                    <button type="button" className="text-slate-300 hover:text-red-500" onClick={() => {
                                                                        const updated = [...academicHistory];
                                                                        updated[index].courses = updated[index].courses.filter((_, i) => i !== cIdx);
                                                                        setAcademicHistory(updated);
                                                                    }}><X size={12} /></button>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            /* STANDARD FORM (NON-STUDENT OR EDITING) */
                            <div className="space-y-5">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase px-1">Full Name</label>
                                    <Input
                                        placeholder="e.g. Alexander Pierce"
                                        className="rounded-xl border-slate-200 focus:ring-primary-900/20"
                                        value={newUser.name}
                                        onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase px-1">Email Address</label>
                                    <Input
                                        type="email"
                                        placeholder="e.g. alexander@kce.ac.in"
                                        className="rounded-xl border-slate-200 focus:ring-primary-900/20"
                                        value={newUser.email}
                                        onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase px-1">Security Password</label>
                                    <Input
                                        type="password"
                                        placeholder="••••••••"
                                        className="rounded-xl border-slate-200 focus:ring-primary-900/20"
                                        value={newUser.password}
                                        onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                                    />
                                </div>
                            </div>
                        )}
                    </form>
                )}
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal
                isOpen={deleteConfirm.isOpen}
                onClose={() => setDeleteConfirm({ ...deleteConfirm, isOpen: false })}
                title="Confirm Identity Deletion"
                footer={
                    <div className="flex gap-3 w-full">
                        <Button
                            variant="ghost"
                            onClick={() => setDeleteConfirm({ ...deleteConfirm, isOpen: false })}
                            className="flex-1 font-black tracking-widest text-[10px] h-11 rounded-xl"
                        >
                            CANCEL
                        </Button>
                        <Button
                            onClick={executeDelete}
                            className="flex-1 bg-red-600 hover:bg-red-700 text-white font-black tracking-widest text-[10px] h-11 rounded-xl shadow-lg shadow-red-200"
                        >
                            REVOKE ACCESS
                        </Button>
                    </div>
                }
            >
                <div className="flex flex-col items-center text-center p-4">
                    <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-6 border border-red-100 animate-pulse">
                        <ShieldAlert size={32} className="text-red-600" />
                    </div>
                    <h4 className="text-lg font-black text-slate-900 mb-2 underline decoration-red-500/30 underline-offset-4">Security Protocol: Access Revocation</h4>
                    <p className="text-slate-500 text-sm font-medium leading-relaxed">
                        You are about to permanently delete the identity record for <span className="font-black text-slate-900">"{deleteConfirm.label}"</span>.
                        This action will revoke all system access and is non-recoverable. Do you wish to proceed?
                    </p>
                </div>
            </Modal>
        </div>
    );
};

export default ManageUsers;
