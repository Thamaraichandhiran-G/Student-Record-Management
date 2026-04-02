import { useState, useEffect } from 'react';
import { Card, Button, Table, TableHeader, TableBody, TableHead, TableRow, TableCell, Input, StatusBadge } from '../../components/ui';
import Modal from '../../components/ui/Modal';
import { Settings, Plus, Calendar, BookOpen, Trash2, Edit2, ShieldAlert, Cpu, Globe, Database } from 'lucide-react';
import { adminAPI } from '../../lib/api';
import { useToast } from '../../context/ToastContext';

const AdminSettings = () => {
    const [activeTab, setActiveTab] = useState('courses');
    const [courses, setCourses] = useState([]);
    const [academicYears, setAcademicYears] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [sections, setSections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [retentionPolicies, setRetentionPolicies] = useState([]);
    const [retentionPolicy, setRetentionPolicy] = useState({ dataType: 'STUDENT_RECORDS', retentionPeriodDays: 1825, description: 'Move to Cold Storage (Archive)' });
    const { showToast } = useToast();

    const fetchTabContent = async (tab) => {
        setLoading(true);
        try {
            switch (tab) {
                case 'courses':
                    const coursesData = await adminAPI.getCourses();
                    setCourses(coursesData);
                    // Also fetch departments for the "Add Course" modal dropdown
                    const deptsData = await adminAPI.getDepartments();
                    setDepartments(deptsData);
                    break;
                case 'departments':
                    setDepartments(await adminAPI.getDepartments());
                    break;
                case 'sections':
                    const [sectionsData, deptsForSections] = await Promise.all([
                        adminAPI.getSections(),
                        adminAPI.getDepartments()
                    ]);
                    setSections(sectionsData);
                    setDepartments(deptsForSections);
                    break;
                case 'academic':
                    setAcademicYears(await adminAPI.getBatches());
                    break;
                case 'system':
                    const policies = await adminAPI.getRetentionPolicies();
                    setRetentionPolicies(policies);
                    break;
                default:
                    break;
            }
        } catch (error) {
            console.error(`Error fetching data for tab ${tab}:`, error);
            showToast(`Failed to fetch ${tab} data. Please check your connection.`, 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTabContent(activeTab);
    }, [activeTab]);

    // Metadata like departments might be needed across tabs for modals, 
    // but the user wants fresh fetch every time, so we fetch on tab change.

    // Modal States
    const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
    const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
    const [isDeptModalOpen, setIsDeptModalOpen] = useState(false);
    const [isSectionModalOpen, setIsSectionModalOpen] = useState(false);
    const [isRetentionModalOpen, setIsRetentionModalOpen] = useState(false);

    // Form States
    const [newCourse, setNewCourse] = useState({ courseCode: '', courseName: '', departmentId: '', credits: 0 });
    const [newBatch, setNewBatch] = useState({ yearLabel: '', startDate: '', endDate: '', isCurrent: false });
    const [newDept, setNewDept] = useState({ deptCode: '', deptName: '', hodName: '' });
    const [newSection, setNewSection] = useState({ departmentId: '', sectionName: '', tutorName: '', studentCount: 0 });
    const [editingItem, setEditingItem] = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, type: '', id: null, label: '' });

    const handleCourseSubmit = async (e) => {
        e.preventDefault();
        if (!newCourse.courseName || !newCourse.courseCode || !newCourse.departmentId) {
            showToast('Please fill all mandatory fields.', 'error');
            return;
        }
        try {
            const coursePayload = {
                courseCode: newCourse.courseCode.trim(),
                courseName: newCourse.courseName.trim(),
                department: { id: parseInt(newCourse.departmentId) },
                credits: parseInt(newCourse.credits) || 0
            };

            if (editingItem) {
                await adminAPI.updateCourse(editingItem.id, coursePayload);
                showToast('Course updated successfully!', 'success');
            } else {
                await adminAPI.addCourse(coursePayload);
                showToast('Course created successfully!', 'success');
            }

            setNewCourse({ courseCode: '', courseName: '', departmentId: '', credits: 0 });
            setEditingItem(null);
            setIsCourseModalOpen(false);
            fetchTabContent('courses');
        } catch (error) {
            console.error('Error saving course:', error);
            const errorMsg = error.response?.data?.message || 'Failed to save course. Please try again.';
            showToast(errorMsg, 'error');
        }
    };

    const handleBatchSubmit = async (e) => {
        e.preventDefault();
        if (!newBatch.yearLabel || !newBatch.startDate || !newBatch.endDate) {
            showToast('Please fill all mandatory fields.', 'error');
            return;
        }
        try {
            if (editingItem) {
                await adminAPI.updateBatch(editingItem.id, newBatch);
                showToast('Academic year session updated successfully!', 'success');
            } else {
                await adminAPI.addBatch(newBatch);
                showToast('Academic year session initiated successfully!', 'success');
            }
            setNewBatch({ yearLabel: '', startDate: '', endDate: '', isCurrent: false });
            setEditingItem(null);
            setIsBatchModalOpen(false);
            fetchTabContent('academic');
        } catch (error) {
            console.error('Error saving batch:', error);
            const errorMsg = error.response?.data?.message || 'Failed to save academic session.';
            showToast(errorMsg, 'error');
        }
    };

    const handleDeptSubmit = async (e) => {
        e.preventDefault();
        if (!newDept.deptName || !newDept.deptCode) {
            showToast('Please fill all mandatory fields.', 'error');
            return;
        }
        try {
            if (editingItem) {
                await adminAPI.updateDepartment(editingItem.id, newDept);
                showToast('Department updated successfully!', 'success');
            } else {
                await adminAPI.addDepartment(newDept);
                showToast('Department created successfully!', 'success');
            }
            setNewDept({ deptCode: '', deptName: '', hodName: '' });
            setEditingItem(null);
            setIsDeptModalOpen(false);
            fetchTabContent('departments');
        } catch (error) {
            console.error('Error saving department:', error);
            const errorMsg = error.response?.data?.message || 'Failed to save department.';
            showToast(errorMsg, 'error');
        }
    };

    const handleSectionSubmit = async (e) => {
        e.preventDefault();
        if (!newSection.sectionName || !newSection.departmentId) {
            showToast('Please fill all mandatory fields.', 'error');
            return;
        }
        try {
            const sectionPayload = {
                department: { id: parseInt(newSection.departmentId) },
                sectionName: newSection.sectionName.trim(),
                tutorName: newSection.tutorName.trim(),
                studentCount: parseInt(newSection.studentCount) || 0
            };

            if (editingItem) {
                await adminAPI.updateSection(editingItem.id, sectionPayload);
                showToast('Section updated successfully!', 'success');
            } else {
                await adminAPI.addSection(sectionPayload);
                showToast('Section created successfully!', 'success');
            }
            setNewSection({ departmentId: '', sectionName: '', tutorName: '', studentCount: 0 });
            setEditingItem(null);
            setIsSectionModalOpen(false);
            fetchTabContent('sections');
        } catch (error) {
            console.error('Error saving section:', error);
            const errorMsg = error.response?.data?.message || 'Failed to save section.';
            showToast(errorMsg, 'error');
        }
    };

    const handleEdit = (type, item) => {
        setEditingItem(item);
        switch (type) {
            case 'course':
                setNewCourse({
                    courseCode: item.courseCode,
                    courseName: item.courseName,
                    departmentId: item.department?.id || '',
                    credits: item.credits
                });
                setIsCourseModalOpen(true);
                break;
            case 'batch':
                setNewBatch({
                    yearLabel: item.yearLabel,
                    startDate: item.startDate,
                    endDate: item.endDate,
                    isCurrent: item.isCurrent
                });
                setIsBatchModalOpen(true);
                break;
            case 'department':
                setNewDept({
                    deptCode: item.deptCode,
                    deptName: item.deptName,
                    hodName: item.hodName || ''
                });
                setIsDeptModalOpen(true);
                break;
            case 'section':
                setNewSection({
                    departmentId: item.department?.id || '',
                    sectionName: item.sectionName,
                    tutorName: item.tutorName || '',
                    studentCount: item.studentCount
                });
                setIsSectionModalOpen(true);
                break;
            case 'retention':
                setRetentionPolicy({
                    id: item.id,
                    dataType: item.dataType,
                    retentionPeriodDays: item.retentionPeriodDays,
                    description: item.description
                });
                setIsRetentionModalOpen(true);
                break;
            default:
                break;
        }
    };

    const initiationDeletion = (type, id, label) => {
        setDeleteConfirm({ isOpen: true, type, id, label });
    };

    const executeDelete = async () => {
        const { type, id } = deleteConfirm;
        try {
            switch (type) {
                case 'course':
                    await adminAPI.deleteCourse(id);
                    fetchTabContent('courses');
                    break;
                case 'batch':
                    await adminAPI.deleteBatch(id);
                    fetchTabContent('academic');
                    break;
                case 'department':
                    await adminAPI.deleteDepartment(id);
                    fetchTabContent('departments');
                    break;
                case 'section':
                    await adminAPI.deleteSection(id);
                    fetchTabContent('sections');
                    break;
                case 'retention':
                    await adminAPI.deleteRetentionPolicy(id);
                    fetchTabContent('system');
                    break;
                default:
                    break;
            }
            showToast(`${type.charAt(0).toUpperCase() + type.slice(1)} deleted successfully.`, 'success');
        } catch (error) {
            console.error(`Error deleting ${type}:`, error);
            showToast(`Failed to delete ${type}.`, 'error');
        } finally {
            setDeleteConfirm({ isOpen: false, type: '', id: null, label: '' });
        }
    };

    const handleRetentionSubmit = async (e) => {
        e.preventDefault();
        try {
            await adminAPI.updateRetentionPolicy(retentionPolicy);
            setIsRetentionModalOpen(false);
            fetchTabContent('system');
            showToast('Retention policy updated successfully!', 'success');
        } catch (error) {
            console.error('Error updating retention policy:', error);
            showToast('Failed to update retention policy.', 'error');
        }
    };

    return (
        <>
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-slate-200 pb-8">
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tight">System Configuration</h1>
                        <p className="text-slate-500 mt-2 font-bold tracking-widest text-[11px] flex items-center gap-2">
                            <Cpu size={14} className="text-primary-900" /> Administrative Policy Management
                        </p>
                    </div>
                    <div className="bg-slate-100 p-1.5 rounded-2xl flex gap-1 shadow-inner">
                        <button
                            onClick={() => setActiveTab('courses')}
                            className={`px-6 py-2.5 rounded-xl text-xs font-black tracking-widest transition-all duration-300 ${activeTab === 'courses' ? 'bg-[#083344] text-white shadow-xl' : 'text-slate-500 hover:text-slate-800'}`}
                        >
                            Courses
                        </button>
                        <button
                            onClick={() => setActiveTab('departments')}
                            className={`px-6 py-2.5 rounded-xl text-xs font-black tracking-widest transition-all duration-300 ${activeTab === 'departments' ? 'bg-[#083344] text-white shadow-xl' : 'text-slate-500 hover:text-slate-800'}`}
                        >
                            Departments
                        </button>
                        <button
                            onClick={() => setActiveTab('sections')}
                            className={`px-6 py-2.5 rounded-xl text-xs font-black tracking-widest transition-all duration-300 ${activeTab === 'sections' ? 'bg-[#083344] text-white shadow-xl' : 'text-slate-500 hover:text-slate-800'}`}
                        >
                            Sections
                        </button>
                        <button
                            onClick={() => setActiveTab('academic')}
                            className={`px-6 py-2.5 rounded-xl text-xs font-black tracking-widest transition-all duration-300 ${activeTab === 'academic' ? 'bg-[#083344] text-white shadow-xl' : 'text-slate-500 hover:text-slate-800'}`}
                        >
                            Academic Year Management
                        </button>
                        <button
                            onClick={() => setActiveTab('system')}
                            className={`px-6 py-2.5 rounded-xl text-xs font-black tracking-widest transition-all duration-300 ${activeTab === 'system' ? 'bg-[#083344] text-white shadow-xl' : 'text-slate-500 hover:text-slate-800'}`}
                        >
                            Core Engine
                        </button>
                    </div>
                </header>

                {activeTab === 'courses' && (
                    <Card className="p-0 border-0 shadow-2xl shadow-slate-200/50 bg-white overflow-hidden rounded-3xl">
                        <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
                            <div>
                                <h3 className="font-black text-slate-900 tracking-[0.2em] text-xs flex items-center gap-2">
                                    <BookOpen size={18} className="text-primary-900" /> Course Catalog
                                </h3>
                                <p className="text-xs text-slate-400 font-bold mt-1">Definition of academic tracks and enrollment quotas.</p>
                            </div>
                            <Button
                                onClick={() => {
                                    setEditingItem(null);
                                    setNewCourse({ courseCode: '', courseName: '', departmentId: '', credits: 0 });
                                    setIsCourseModalOpen(true);
                                }}
                                className="bg-[#083344] hover:bg-[#164e63] font-black tracking-widest text-[10px] h-11 px-8 rounded-2xl shadow-xl shadow-primary-900/20 active:scale-95 transition-all"
                            >
                                <Plus size={16} className="mr-2" /> Add Course
                            </Button>
                        </div>
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader className="bg-slate-50/50">
                                    <TableHead className="px-8 py-5 font-black tracking-widest text-[10px] text-slate-400 uppercase">Course Code</TableHead>
                                    <TableHead className="px-8 py-5 font-black tracking-widest text-[10px] text-slate-400 uppercase">Course Name</TableHead>
                                    <TableHead className="px-8 py-5 font-black tracking-widest text-[10px] text-slate-400 uppercase">Credits</TableHead>
                                    <TableHead className="px-8 py-5 font-black tracking-widest text-[10px] text-slate-400 uppercase">Department</TableHead>
                                    <TableHead className="px-8 py-5 text-right font-black tracking-widest text-[10px] text-slate-400 uppercase">Actions</TableHead>
                                </TableHeader>
                                <TableBody>
                                    {courses.map((course) => (
                                        <TableRow key={course.id} className="hover:bg-slate-50/50 transition-colors group">
                                            <TableCell className="px-8 py-5">
                                                <span className="bg-primary-900/5 text-primary-900 px-3 py-1.5 rounded-xl font-black text-[11px] border border-primary-900/10">
                                                    {course.courseCode}
                                                </span>
                                            </TableCell>
                                            <TableCell className="px-8 py-5 font-black text-slate-800 text-sm">{course.courseName}</TableCell>
                                            <TableCell className="px-8 py-5">
                                                <span className="text-xs font-bold text-slate-500 flex items-center gap-2">
                                                    <BookOpen size={12} /> {course.credits} Credits
                                                </span>
                                            </TableCell>
                                            <TableCell className="px-8 py-5 font-bold text-slate-500 text-xs">
                                                {course.department?.deptName || 'N/A'}
                                            </TableCell>
                                            <TableCell className="px-8 py-5 text-right">
                                                <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <Button onClick={() => handleEdit('course', course)} variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-slate-400 hover:text-blue-600 hover:bg-blue-50">
                                                        <Edit2 size={16} />
                                                    </Button>
                                                    <Button onClick={() => initiationDeletion('course', course.id, course.courseName)} variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50">
                                                        <Trash2 size={16} />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </Card>
                )}

                {activeTab === 'academic' && (
                    <Card className="p-0 border-0 shadow-2xl shadow-slate-200/50 bg-white overflow-hidden rounded-3xl">
                        <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
                            <h3 className="font-black text-slate-900 tracking-[0.2em] text-xs flex items-center gap-2">
                                <Calendar size={18} className="text-primary-900" /> Session Governance
                            </h3>
                            <Button
                                onClick={() => {
                                    setEditingItem(null);
                                    setNewBatch({ yearLabel: '', startDate: '', endDate: '', isCurrent: false });
                                    setIsBatchModalOpen(true);
                                }}
                                className="bg-[#083344] hover:bg-[#164e63] font-black tracking-widest text-[10px] h-11 px-8 rounded-2xl shadow-xl shadow-primary-900/20 active:scale-95 transition-all"
                            >
                                <Plus size={16} className="mr-2" /> New Academic Year
                            </Button>
                        </div>
                        <Table>
                            <TableHeader className="bg-slate-50/50">
                                <TableHead className="px-8 py-5 font-black tracking-widest text-[10px] text-slate-400">Session ID</TableHead>
                                <TableHead className="px-8 py-5 font-black tracking-widest text-[10px] text-slate-400">Academic Window</TableHead>
                                <TableHead className="px-8 py-5 font-black tracking-widest text-[10px] text-slate-400">Session Range</TableHead>
                                <TableHead className="px-8 py-5 font-black tracking-widest text-[10px] text-slate-400">Live Status</TableHead>
                                <TableHead className="px-8 py-5 text-right font-black tracking-widest text-[10px] text-slate-400">Actions</TableHead>
                            </TableHeader>
                            <TableBody>
                                {academicYears.map((ay) => (
                                    <TableRow key={ay.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <TableCell className="px-8 py-5 text-[10px] font-bold text-slate-400 tracking-wider font-mono">
                                            SV-AC-{ay.id.toString().padStart(3, '0')}
                                        </TableCell>
                                        <TableCell className="px-8 py-5">
                                            <p className="font-black text-slate-900 text-sm tracking-tight">{ay.yearLabel}</p>
                                        </TableCell>
                                        <TableCell className="px-8 py-5">
                                            <p className="text-[10px] font-bold text-slate-500 tracking-wider">{ay.startDate} — {ay.endDate}</p>
                                        </TableCell>
                                        <TableCell className="px-8 py-5">
                                            <StatusBadge status={ay.isCurrent ? 'success' : 'neutral'}>
                                                {ay.isCurrent ? 'Active' : 'Inactive'}
                                            </StatusBadge>
                                        </TableCell>
                                        <TableCell className="px-8 py-5 text-right">
                                            <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Button onClick={() => handleEdit('batch', ay)} variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-slate-400 hover:text-blue-600 hover:bg-blue-50">
                                                    <Edit2 size={16} />
                                                </Button>
                                                <Button onClick={() => initiationDeletion('batch', ay.id, ay.yearLabel)} variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50">
                                                    <Trash2 size={16} />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </Card>
                )}

                {activeTab === 'departments' && (
                    <Card className="p-0 border-0 shadow-2xl shadow-slate-200/50 bg-white overflow-hidden rounded-3xl">
                        <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
                            <div>
                                <h3 className="font-black text-slate-900 tracking-[0.2em] text-xs flex items-center gap-2">
                                    <Globe size={18} className="text-primary-900" /> Department Infrastructure
                                </h3>
                                <p className="text-xs text-slate-400 font-bold mt-1">Management of academic departments and leadership.</p>
                            </div>
                            <Button
                                onClick={() => {
                                    setEditingItem(null);
                                    setNewDept({ deptCode: '', deptName: '', hodName: '' });
                                    setIsDeptModalOpen(true);
                                }}
                                className="bg-[#083344] hover:bg-[#164e63] font-black tracking-widest text-[10px] h-11 px-8 rounded-2xl shadow-xl shadow-primary-900/20 active:scale-95 transition-all"
                            >
                                <Plus size={16} className="mr-2" /> New Department
                            </Button>
                        </div>
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader className="bg-slate-50/50">
                                    <TableHead className="px-8 py-5 font-black tracking-widest text-[10px] text-slate-400">Dept Code</TableHead>
                                    <TableHead className="px-8 py-5 font-black tracking-widest text-[10px] text-slate-400">Department Name</TableHead>
                                    <TableHead className="px-8 py-5 font-black tracking-widest text-[10px] text-slate-400">Head of Dept</TableHead>
                                    <TableHead className="px-8 py-5 text-right font-black tracking-widest text-[10px] text-slate-400">Actions</TableHead>
                                </TableHeader>
                                <TableBody>
                                    {departments.map((dept) => (
                                        <TableRow key={dept.id} className="hover:bg-slate-50/50 transition-colors group">
                                            <TableCell className="px-8 py-5 font-mono font-bold text-primary-900 text-xs">{dept.deptCode}</TableCell>
                                            <TableCell className="px-8 py-5 font-black text-slate-900">{dept.deptName}</TableCell>
                                            <TableCell className="px-8 py-5 text-slate-500 font-bold text-xs">{dept.hodName || 'Not Assigned'}</TableCell>
                                            <TableCell className="px-8 py-5 text-right">
                                                <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <Button onClick={() => handleEdit('department', dept)} variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-slate-400 hover:text-blue-600 hover:bg-blue-50">
                                                        <Edit2 size={16} />
                                                    </Button>
                                                    <Button onClick={() => initiationDeletion('department', dept.id, dept.deptName)} variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50">
                                                        <Trash2 size={16} />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </Card>
                )}

                {activeTab === 'sections' && (
                    <Card className="p-0 border-0 shadow-2xl shadow-slate-200/50 bg-white overflow-hidden rounded-3xl">
                        <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
                            <div>
                                <h3 className="font-black text-slate-900 tracking-[0.2em] text-xs flex items-center gap-2">
                                    <Database size={18} className="text-primary-900" /> Section Configuration
                                </h3>
                                <p className="text-xs text-slate-400 font-bold mt-1">Allocation of student sections and assigned tutors.</p>
                            </div>
                            <Button
                                onClick={() => {
                                    setEditingItem(null);
                                    setNewSection({ departmentId: '', sectionName: '', tutorName: '', studentCount: 0 });
                                    setIsSectionModalOpen(true);
                                }}
                                className="bg-[#083344] hover:bg-[#164e63] font-black tracking-widest text-[10px] h-11 px-8 rounded-2xl shadow-xl shadow-primary-900/20 active:scale-95 transition-all"
                            >
                                <Plus size={16} className="mr-2" /> New Section
                            </Button>
                        </div>
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader className="bg-slate-50/50">
                                    <TableHead className="px-8 py-5 font-black tracking-widest text-[10px] text-slate-400">Department</TableHead>
                                    <TableHead className="px-8 py-5 font-black tracking-widest text-[10px] text-slate-400">Section</TableHead>
                                    <TableHead className="px-8 py-5 font-black tracking-widest text-[10px] text-slate-400">Tutor</TableHead>
                                    <TableHead className="px-8 py-5 font-black tracking-widest text-[10px] text-slate-400">Capacity</TableHead>
                                    <TableHead className="px-8 py-5 text-right font-black tracking-widest text-[10px] text-slate-400">Actions</TableHead>
                                </TableHeader>
                                <TableBody>
                                    {sections.map((section) => (
                                        <TableRow key={section.id} className="hover:bg-slate-50/50 transition-colors group">
                                            <TableCell className="px-8 py-5 text-slate-500 font-bold text-xs">{section.department?.deptName || 'N/A'}</TableCell>
                                            <TableCell className="px-8 py-5">
                                                <span className="bg-primary-900 text-white px-3 py-1 rounded-lg font-black text-xs">
                                                    {section.sectionName}
                                                </span>
                                            </TableCell>
                                            <TableCell className="px-8 py-5 font-black text-slate-900">{section.tutorName || 'Unassigned'}</TableCell>
                                            <TableCell className="px-8 py-5 font-mono text-xs">{section.studentCount} / 60</TableCell>
                                            <TableCell className="px-8 py-5 text-right">
                                                <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <Button onClick={() => handleEdit('section', section)} variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-slate-400 hover:text-blue-600 hover:bg-blue-50">
                                                        <Edit2 size={16} />
                                                    </Button>
                                                    <Button onClick={() => initiationDeletion('section', section.id, section.sectionName)} variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50">
                                                        <Trash2 size={16} />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </Card>
                )}

                {activeTab === 'system' && (
                    <div className="grid md:grid-cols-2 gap-8">
                        <Card className="p-8 border-0 shadow-2xl bg-[#083344] text-white relative overflow-hidden group rounded-3xl">
                            <div className="relative z-10">
                                <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center mb-8 border border-white/20 shadow-xl group-hover:scale-110 transition-transform">
                                    <Globe className="text-white" size={28} />
                                </div>
                                <h3 className="text-2xl font-black mb-3 tracking-tight">Geographical Policies</h3>
                                <p className="text-white/60 text-sm font-medium leading-relaxed mb-8">
                                    Define regional access constraints and localization standards for global document verification.
                                </p>
                                <Button variant="outline" className="text-white border-white/20 hover:bg-white/10 font-black tracking-widest text-[10px] h-11 px-8 rounded-2xl">
                                    Configure Nodes
                                </Button>
                            </div>
                            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                        </Card>

                        <Card className="p-8 border-0 shadow-2xl bg-white relative overflow-hidden group rounded-3xl">
                            <div className="flex justify-between items-start mb-8">
                                <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center border border-amber-100 shadow-sm group-hover:scale-110 transition-transform">
                                    <Database className="text-amber-600" size={28} />
                                </div>
                                <Button
                                    onClick={() => {
                                        setEditingItem(null);
                                        setRetentionPolicy({ dataType: 'STUDENT_RECORDS', retentionPeriodDays: 1825, description: 'Move to Cold Storage (Archive)' });
                                        setIsRetentionModalOpen(true);
                                    }}
                                    className="bg-[#083344] hover:bg-[#164e63] font-black tracking-widest text-[10px] h-10 px-6 rounded-xl shadow-lg active:scale-95 transition-all"
                                >
                                    <Plus size={14} className="mr-2" /> New Policy
                                </Button>
                            </div>
                            <h3 className="text-2xl font-black text-slate-900 mb-3 tracking-tight">Data Retention Engine</h3>
                            <p className="text-slate-500 text-sm font-medium leading-relaxed mb-6">
                                Automate the archival of academic records post-graduation and configure cold storage life-cycles.
                            </p>

                            <div className="space-y-4">
                                {retentionPolicies.map((policy) => (
                                    <div key={policy.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between group/item">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-amber-600 border border-slate-200">
                                                <Calendar size={18} />
                                            </div>
                                            <div>
                                                <p className="font-black text-slate-900 text-[11px] tracking-widest uppercase">{policy.dataType.replace('_', ' ')}</p>
                                                <p className="text-xs text-slate-500 font-bold">{Math.round(policy.retentionPeriodDays / 365)} Year Period • {policy.description}</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-1 opacity-0 group-hover/item:opacity-100 transition-opacity">
                                            <button onClick={() => handleEdit('retention', policy)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-white rounded-lg transition-colors">
                                                <Edit2 size={14} />
                                            </button>
                                            <button onClick={() => initiationDeletion('retention', policy.id, policy.dataType)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-white rounded-lg transition-colors">
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                {retentionPolicies.length === 0 && (
                                    <p className="text-center py-4 text-xs font-bold text-slate-400 border-2 border-dashed border-slate-100 rounded-2xl">No policies configured.</p>
                                )}
                            </div>
                        </Card>
                    </div>
                )}
            </div >

            {/* Add Course Modal */}
            < Modal
                isOpen={isCourseModalOpen}
                onClose={() => setIsCourseModalOpen(false)}
                title={editingItem ? "Edit Course Details" : "Add New Course"}
                footer={
                    < div className="flex gap-3 w-full" >
                        <Button
                            variant="ghost"
                            onClick={() => setIsCourseModalOpen(false)}
                            className="flex-1 font-black tracking-widest text-[10px] h-11 rounded-xl"
                        >
                            CANCEL
                        </Button>
                        <Button
                            onClick={handleCourseSubmit}
                            className="flex-1 bg-[#083344] hover:bg-[#164e63] font-black tracking-widest text-[10px] h-11 rounded-xl shadow-lg"
                        >
                            {editingItem ? 'UPDATE COURSE' : 'CREATE COURSE'}
                        </Button>
                    </div >
                }
            >
                <form className="space-y-5">
                    <div className="space-y-2">
                        <label htmlFor="courseName" className="text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase px-1">Course Name</label>
                        <Input
                            id="courseName"
                            name="courseName"
                            placeholder="e.g. B.E. Computer Science and Design"
                            className="rounded-xl border-slate-200 focus:ring-primary-900/20"
                            value={newCourse.courseName}
                            onChange={(e) => setNewCourse({ ...newCourse, courseName: e.target.value })}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label htmlFor="courseCode" className="text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase px-1">Course Code</label>
                            <Input
                                id="courseCode"
                                name="courseCode"
                                placeholder="e.g. CSD"
                                className="rounded-xl border-slate-200 focus:ring-primary-900/20"
                                value={newCourse.courseCode}
                                onChange={(e) => setNewCourse({ ...newCourse, courseCode: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="courseDepartment" className="text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase px-1">Department</label>
                            <select
                                id="courseDepartment"
                                name="courseDepartment"
                                className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-900/20 transition-all font-medium text-slate-600"
                                value={newCourse.departmentId}
                                onChange={(e) => setNewCourse({ ...newCourse, departmentId: e.target.value })}
                            >
                                <option value="">Select Department</option>
                                {departments.map(dept => (
                                    <option key={dept.id} value={dept.id}>{dept.deptName}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label htmlFor="courseCredits" className="text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase px-1">Credits</label>
                        <Input
                            id="courseCredits"
                            name="courseCredits"
                            type="number"
                            placeholder="e.g. 180"
                            className="rounded-xl border-slate-200 focus:ring-primary-900/20"
                            value={newCourse.credits}
                            onChange={(e) => setNewCourse({ ...newCourse, credits: e.target.value })}
                        />
                    </div>
                </form>
            </Modal >

            {/* Add Batch Modal */}
            < Modal
                isOpen={isBatchModalOpen}
                onClose={() => setIsBatchModalOpen(false)}
                title={editingItem ? "Edit Academic Year Session" : "Create Academic Year Session"}
                footer={
                    < div className="flex gap-3 w-full" >
                        <Button
                            variant="ghost"
                            onClick={() => setIsBatchModalOpen(false)}
                            className="flex-1 font-black tracking-widest text-[10px] h-11 rounded-xl"
                        >
                            CANCEL
                        </Button>
                        <Button
                            onClick={handleBatchSubmit}
                            className="flex-1 bg-[#083344] hover:bg-[#164e63] font-black tracking-widest text-[10px] h-11 rounded-xl shadow-lg"
                        >
                            {editingItem ? 'SAVE CHANGES' : 'CREATE SESSION'}
                        </Button>
                    </div >
                }
            >
                <form className="space-y-5">
                    <div className="space-y-2">
                        <label htmlFor="yearLabel" className="text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase px-1">Academic Year Label</label>
                        <Input
                            id="yearLabel"
                            name="yearLabel"
                            placeholder="e.g. 2024-2025"
                            className="rounded-xl border-slate-200 focus:ring-primary-900/20"
                            value={newBatch.yearLabel}
                            onChange={(e) => setNewBatch({ ...newBatch, yearLabel: e.target.value })}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label htmlFor="startDate" className="text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase px-1">Start Date</label>
                            <Input
                                id="startDate"
                                name="startDate"
                                type="date"
                                className="rounded-xl border-slate-200 focus:ring-primary-900/20"
                                value={newBatch.startDate}
                                onChange={(e) => setNewBatch({ ...newBatch, startDate: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="endDate" className="text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase px-1">End Date</label>
                            <Input
                                id="endDate"
                                name="endDate"
                                type="date"
                                className="rounded-xl border-slate-200 focus:ring-primary-900/20"
                                value={newBatch.endDate}
                                onChange={(e) => setNewBatch({ ...newBatch, endDate: e.target.value })}
                            />
                        </div>
                    </div>
                    <div className="flex items-center gap-3 px-1 pt-2">
                        <input
                            type="checkbox"
                            id="isCurrent"
                            className="w-4 h-4 rounded border-slate-300 text-primary-900 focus:ring-primary-900/20"
                            checked={newBatch.isCurrent}
                            onChange={(e) => setNewBatch({ ...newBatch, isCurrent: e.target.checked })}
                        />
                        <label htmlFor="isCurrent" className="text-[10px] font-black text-slate-600 tracking-widest uppercase cursor-pointer">Set as Current Session</label>
                    </div>
                </form>
            </Modal >
            {/* Add Department Modal */}
            < Modal
                isOpen={isDeptModalOpen}
                onClose={() => setIsDeptModalOpen(false)}
                title={editingItem ? "Edit Department" : "Create Department"}
                footer={
                    < div className="flex gap-3 w-full" >
                        <Button
                            variant="ghost"
                            onClick={() => setIsDeptModalOpen(false)}
                            className="flex-1 font-black tracking-widest text-[10px] h-11 rounded-xl"
                        >
                            CANCEL
                        </Button>
                        <Button
                            onClick={handleDeptSubmit}
                            className="flex-1 bg-[#083344] hover:bg-[#164e63] font-black tracking-widest text-[10px] h-11 rounded-xl shadow-lg"
                        >
                            {editingItem ? 'UPDATE DEPARTMENT' : 'CREATE DEPARTMENT'}
                        </Button>
                    </div >
                }
            >
                <form className="space-y-5">
                    <div className="space-y-2">
                        <label htmlFor="deptName" className="text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase px-1">Dept Name</label>
                        <Input
                            id="deptName"
                            name="deptName"
                            placeholder="e.g. Computer Science and Engineering"
                            className="rounded-xl border-slate-200 focus:ring-primary-900/20"
                            value={newDept.deptName}
                            onChange={(e) => setNewDept({ ...newDept, deptName: e.target.value })}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label htmlFor="deptCode" className="text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase px-1">Dept Code</label>
                            <Input
                                id="deptCode"
                                name="deptCode"
                                placeholder="e.g. CSE"
                                className="rounded-xl border-slate-200 focus:ring-primary-900/20"
                                value={newDept.deptCode}
                                onChange={(e) => setNewDept({ ...newDept, deptCode: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="hodName" className="text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase px-1">Head of Dept</label>
                            <Input
                                id="hodName"
                                name="hodName"
                                placeholder="e.g. Dr. A. Smith"
                                className="rounded-xl border-slate-200 focus:ring-primary-900/20"
                                value={newDept.hodName}
                                onChange={(e) => setNewDept({ ...newDept, hodName: e.target.value })}
                            />
                        </div>
                    </div>
                </form>
            </Modal >

            {/* Add Section Modal */}
            < Modal
                isOpen={isSectionModalOpen}
                onClose={() => setIsSectionModalOpen(false)}
                title={editingItem ? "Edit Academic Section" : "Create Academic Section"}
                footer={
                    < div className="flex gap-3 w-full" >
                        <Button
                            variant="ghost"
                            onClick={() => setIsSectionModalOpen(false)}
                            className="flex-1 font-black tracking-widest text-[10px] h-11 rounded-xl"
                        >
                            CANCEL
                        </Button>
                        <Button
                            onClick={handleSectionSubmit}
                            className="flex-1 bg-[#083344] hover:bg-[#164e63] font-black tracking-widest text-[10px] h-11 rounded-xl shadow-lg"
                        >
                            {editingItem ? 'SAVE CHANGES' : 'CREATE SECTION'}
                        </Button>
                    </div >
                }
            >
                <form className="space-y-5">
                    <div className="space-y-2">
                        <label htmlFor="sectionDepartment" className="text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase px-1">Department</label>
                        <select
                            id="sectionDepartment"
                            name="sectionDepartment"
                            className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-900/20 transition-all font-medium text-slate-600"
                            value={newSection.departmentId}
                            onChange={(e) => setNewSection({ ...newSection, departmentId: e.target.value })}
                        >
                            <option value="">Select Department</option>
                            {departments.map(dept => (
                                <option key={dept.id} value={dept.id}>{dept.deptName}</option>
                            ))}
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label htmlFor="sectionName" className="text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase px-1">Section Name</label>
                            <Input
                                id="sectionName"
                                name="sectionName"
                                placeholder="e.g. A"
                                className="rounded-xl border-slate-200 focus:ring-primary-900/20"
                                value={newSection.sectionName}
                                onChange={(e) => setNewSection({ ...newSection, sectionName: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="tutorName" className="text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase px-1">Tutor Name</label>
                            <Input
                                id="tutorName"
                                name="tutorName"
                                placeholder="e.g. Mr. Kumar"
                                className="rounded-xl border-slate-200 focus:ring-primary-900/20"
                                value={newSection.tutorName}
                                onChange={(e) => setNewSection({ ...newSection, tutorName: e.target.value })}
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label htmlFor="studentCapacity" className="text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase px-1">Student Capacity</label>
                        <Input
                            id="studentCapacity"
                            name="studentCapacity"
                            type="number"
                            placeholder="60"
                            className="rounded-xl border-slate-200 focus:ring-primary-900/20"
                            value={newSection.studentCount}
                            onChange={(e) => setNewSection({ ...newSection, studentCount: e.target.value })}
                        />
                    </div>
                </form>
            </Modal >
            {/* Retention Policy Modal */}
            < Modal
                isOpen={isRetentionModalOpen}
                onClose={() => setIsRetentionModalOpen(false)}
                title={editingItem ? "Edit Retention Policy" : "Configure Retention Lifecycle"}
                footer={
                    < div className="flex gap-3 w-full" >
                        <Button
                            variant="ghost"
                            onClick={() => setIsRetentionModalOpen(false)}
                            className="flex-1 font-black tracking-widest text-[10px] h-11 rounded-xl"
                        >
                            CANCEL
                        </Button>
                        <Button
                            onClick={handleRetentionSubmit}
                            className="flex-1 bg-slate-900 text-white hover:bg-slate-800 font-black tracking-widest text-[10px] h-11 rounded-xl shadow-lg"
                        >
                            {editingItem ? 'SAVE CHANGES' : 'CREATE POLICY'}
                        </Button>
                    </div >
                }
            >
                <form className="space-y-5">
                    <div className="space-y-2">
                        <label htmlFor="dataCategory" className="text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase px-1">Data Category</label>
                        <select
                            id="dataCategory"
                            name="dataCategory"
                            disabled={editingItem}
                            className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-900/20 transition-all font-medium text-slate-600 disabled:opacity-50"
                            value={retentionPolicy.dataType}
                            onChange={(e) => setRetentionPolicy({ ...retentionPolicy, dataType: e.target.value })}
                        >
                            <option value="STUDENT_RECORDS">Student Academic Records</option>
                            <option value="AUDIT_LOGS">System Audit Logs</option>
                            <option value="TEMP_FILES">Temporary Document Cache</option>
                            <option value="ALUMNI_PROFILES">Alumni Identity Records</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label htmlFor="retentionYears" className="text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase px-1">Retention Period (Years)</label>
                        <Input
                            id="retentionYears"
                            name="retentionYears"
                            type="number"
                            placeholder="5"
                            className="rounded-xl border-slate-200 focus:ring-primary-900/20"
                            value={Math.round(retentionPolicy.retentionPeriodDays / 365)}
                            onChange={(e) => setRetentionPolicy({ ...retentionPolicy, retentionPeriodDays: parseInt(e.target.value) * 365 })}
                        />
                    </div>
                    <div className="space-y-2">
                        <label htmlFor="complianceAction" className="text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase px-1">Compliance Action / Description</label>
                        <select
                            id="complianceAction"
                            name="complianceAction"
                            className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-900/20 transition-all font-medium text-slate-600"
                            value={retentionPolicy.description}
                            onChange={(e) => setRetentionPolicy({ ...retentionPolicy, description: e.target.value })}
                        >
                            <option value="Move to Cold Storage (Archive)">Move to Cold Storage (Archive)</option>
                            <option value="Permanent Deletion (Purge)">Permanent Deletion (Purge)</option>
                            <option value="Anonymize Sensitive Data">Anonymize Sensitive Data</option>
                        </select>
                    </div>
                </form>
            </Modal >

            {/* Delete Confirmation Modal */}
            <Modal
                isOpen={deleteConfirm.isOpen}
                onClose={() => setDeleteConfirm({ ...deleteConfirm, isOpen: false })}
                title="Confirm Permanent Deletion"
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
                            CONFIRM DELETE
                        </Button>
                    </div>
                }
            >
                <div className="flex flex-col items-center text-center p-4">
                    <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-6 border border-red-100 animate-pulse">
                        <ShieldAlert size={32} className="text-red-600" />
                    </div>
                    <h4 className="text-lg font-black text-slate-900 mb-2 underline decoration-red-500/30 underline-offset-4">Warning: Destruction Imminent</h4>
                    <p className="text-slate-500 text-sm font-medium leading-relaxed">
                        Are you absolutely sure you want to delete the {deleteConfirm.type} <span className="font-black text-slate-900">"{deleteConfirm.label}"</span>?
                        This action is irreversible and may impact associated records.
                    </p>
                </div>
            </Modal>
        </>
    );
};

export default AdminSettings;
