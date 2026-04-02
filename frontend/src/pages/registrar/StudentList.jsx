
import React, { useState, useRef, useEffect } from 'react';
import { Card, Input, Button, Table, TableHeader, TableBody, TableHead, TableRow, TableCell, StatusBadge } from '../../components/ui';
import { Search, Filter, Eye, MoreVertical, Plus, X, UserPlus, Copy, Check, Upload, FileSpreadsheet, AlertCircle, Download, Edit2, Trash2, UserCheck, UserX } from 'lucide-react';
import { registrarAPI, adminAPI } from '../../lib/api';
import * as XLSX from 'xlsx';
import { useToast } from '../../context/ToastContext';

const StudentList = () => {
    const { showToast } = useToast();
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({ academicYear: 'all', batch: 'all' });
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 10;

    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
    const [activeMenuId, setActiveMenuId] = useState(null);
    const [selectedStudent, setSelectedStudent] = useState(null);

    const [students, setStudents] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [batches, setBatches] = useState([]);
    const [allCourses, setAllCourses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const [studentData, deptData, batchData, coursesData] = await Promise.all([
                    registrarAPI.getAllStudents(),
                    adminAPI.getDepartments(),
                    adminAPI.getBatches(),
                    adminAPI.getCourses()
                ]);

                setStudents(studentData.map(s => ({
                    ...s,
                    status: s.status || 'active'
                })));
                setDepartments(deptData);
                setBatches(batchData);
                setAllCourses(coursesData);

                // Set initial form data with first available dept/year if adding
                if (deptData.length > 0) {
                    setFormData(prev => ({ ...prev, department: deptData[0].deptName }));
                }
                if (batchData.length > 0) {
                    setFormData(prev => ({
                        ...prev,
                        batch: batchData[0].yearLabel,
                        year: '1st Year'
                    }));
                }

            } catch (error) {
                console.error('Error fetching data:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchInitialData();
    }, []);

    const [uploadStep, setUploadStep] = useState(1); // 1: Select, 2: Preview, 3: Success
    const [selectedFile, setSelectedFile] = useState(null);
    const [parsedCount, setParsedCount] = useState(0);
    const [parsedStudents, setParsedStudents] = useState([]);
    const fileInputRef = useRef(null);

    // Close menu on click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (activeMenuId && !event.target.closest('.actions-menu-container')) {
                setActiveMenuId(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [activeMenuId]);

    // Filter Logic
    const filteredStudents = students.filter(u => {
        const matchesSearch = u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.studentId?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesYear = filters.academicYear === 'all' || u.currentYear === filters.academicYear;
        const matchesBatch = filters.batch === 'all' || u.personalDetails?.batch === filters.batch;
        return matchesSearch && matchesYear && matchesBatch;
    });

    // Pagination Logic
    const totalPages = Math.ceil(filteredStudents.length / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const paginatedStudents = filteredStudents.slice(startIndex, startIndex + ITEMS_PER_PAGE);

    // Single Add Form State
    const [formData, setFormData] = useState({
        name: '',
        rollNo: '',
        email: '',
        password: '',
        department: '',
        year: '',
        dob: '',
        phone: '',
        address: '',
        batch: '',
        semester: '1',
        section: '',
        tutor: '',
        cgpa: '0.00'
    });
    const [academicHistory, setAcademicHistory] = useState([]);
    const [currentStep, setCurrentStep] = useState(1);
    const [availableCourses, setAvailableCourses] = useState([]);
    const [generatedCreds, setGeneratedCreds] = useState(null);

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

    // Handlers
    const handleCreate = async (e) => {
        e.preventDefault();
        try {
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
                currentYear: formData.year,
                cgpa: formData.cgpa,
                status: 'ACTIVE',
                role: 'STUDENT',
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
            const createdStudent = await registrarAPI.createStudent(newStudent);
            setGeneratedCreds({
                username: newStudent.email,
                password: newStudent.personalDetails.password,
                rollNo: newStudent.studentId
            });
            await registrarAPI.getAllStudents().then(setStudents);
            showToast('Student registered successfully', 'success');
        } catch (error) {
            console.error('Failed to create student:', error);
            const errorMsg = error.response?.data?.message || 'Check if Roll No or Email already exists';
            showToast(`Error: ${errorMsg}`, 'error');
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            rollNo: '',
            email: '',
            password: '',
            department: departments.length > 0 ? departments[0].deptName : '',
            batch: batches.length > 0 ? batches[0].yearLabel : '',
            year: '1st Year',
            semester: '1',
            section: '',
            tutor: '',
            cgpa: '0.00',
            dob: '',
            phone: '',
            address: ''
        });
        setGeneratedCreds(null);
        setAcademicHistory([]);
        setCurrentStep(1);
        setIsAddModalOpen(false);
        setIsEditModalOpen(false);
        setSelectedStudent(null);
    };

    const handleEdit = (student) => {
        setSelectedStudent(student);
        setFormData({
            name: student.name,
            rollNo: student.studentId || '',
            email: student.email,
            department: student.department || '',
            year: student.currentYear || '',
            dob: student.dateOfBirth || '',
            phone: student.phone || '',
            address: student.address || '',
            batch: student.batch || '',
            semester: student.semester || '1',
            section: student.section || '',
            tutor: student.tutor || '',
            cgpa: student.cgpa || '0.00'
        });
        setIsEditModalOpen(true);
        setActiveMenuId(null);
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const updatedData = {
                studentId: formData.rollNo,
                name: formData.name,
                email: formData.email,
                dateOfBirth: formData.dob,
                phone: formData.phone,
                address: formData.address,
                department: formData.department,
                batch: formData.batch,
                semester: formData.semester,
                section: formData.section,
                tutor: formData.tutor,
                currentYear: formData.year,
                cgpa: formData.cgpa
            };

            const updatedStudent = await registrarAPI.updateStudent(selectedStudent.studentId, updatedData);

            setStudents(prev => prev.map(s =>
                s.studentId === selectedStudent.studentId ? { ...updatedStudent, status: s.status } : s
            ));

            resetForm();
        } catch (error) {
            console.error("Failed to update student:", error);
            showToast("Failed to update student profile. Please try again.", "error");
        }
    };

    const handleDeleteClick = (student) => {
        setSelectedStudent(student);
        setIsDeleteModalOpen(true);
        setActiveMenuId(null);
    };

    const confirmDelete = async () => {
        try {
            if (selectedStudent.studentId) {
                await registrarAPI.deleteStudent(selectedStudent.studentId);
            }
            setStudents(prev => prev.filter(s => s.id !== selectedStudent.id));
            setIsDeleteModalOpen(false);
            setSelectedStudent(null);
        } catch (error) {
            console.error("Failed to delete student:", error);
        }
    };

    const toggleStatus = (student) => {
        setStudents(prev => prev.map(s =>
            s.id === student.id
                ? { ...s, status: s.status === 'active' ? 'inactive' : 'active' }
                : s
        ));
        setActiveMenuId(null);
    };

    // Bulk Upload Handlers
    const handleFileSelect = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);

            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const data = new Uint8Array(event.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });
                    const firstSheetName = workbook.SheetNames[0];
                    const worksheet = workbook.Sheets[firstSheetName];

                    // Convert to JSON with headers
                    // If the first row is data (no headers), we'll handle it
                    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

                    if (jsonData.length === 0) return;

                    // Determine if first row is header
                    const firstRow = jsonData[0].map(c => String(c).toLowerCase());
                    const hasHeader = firstRow.includes('email') || firstRow.includes('name') || firstRow.includes('roll');
                    const startIndex = hasHeader ? 1 : 0;

                    const parsedStudents = [];
                    const emailSet = new Set();
                    const rollSet = new Set();

                    for (let i = startIndex; i < jsonData.length; i++) {
                        const row = jsonData[i];
                        if (!row || row.length === 0) continue;

                        let student = {};
                        if (hasHeader) {
                            const getVal = (headerName) => {
                                const idx = firstRow.findIndex(h => h.includes(headerName.toLowerCase()));
                                return idx !== -1 ? row[idx] : null;
                            };

                            student = {
                                name: String(getVal('name') || '').trim(),
                                email: String(getVal('email') || '').trim(),
                                phone: String(getVal('phone') || getVal('mobile') || getVal('contact') || '').trim(),
                                dateOfBirth: String(getVal('dob') || getVal('birth') || '').trim(),
                                address: String(getVal('address') || '').trim(),
                                studentId: String(getVal('roll') || getVal('id') || '').trim(),
                                department: String(getVal('dept') || getVal('branch') || 'Computer Science').trim(),
                                batch: String(getVal('batch') || '2025-2029').trim(),
                                currentYear: String(getVal('year') || '1st Year').trim(),
                                semester: String(getVal('sem') || '1').trim(),
                                section: String(getVal('section') || getVal('sec') || '').trim(),
                                cgpa: String(getVal('cgpa') || '0.00').trim(),
                                tutor: String(getVal('tutor') || getVal('advisor') || '').trim(),
                                programme: 'B.TECH',
                                status: 'ACTIVE',
                                role: 'STUDENT'
                            };
                        } else {
                            student = {
                                name: String(row[2] || '').trim(),
                                email: String(row[3] || '').trim(),
                                phone: String(row[4] || '').trim(),
                                dateOfBirth: String(row[6] || '').trim(),
                                address: String(row[5] || '').trim(),
                                studentId: String(row[0] || '').trim(),
                                department: String(row[8] || '').trim() || 'Computer Science',
                                batch: String(row[9] || '').trim() || '2025-2029',
                                currentYear: String(row[10] || '').trim() || '1st Year',
                                semester: String(row[11] || '').trim() || '1',
                                section: String(row[12] || '').trim() || '',
                                cgpa: String(row[13] || '').trim() || '0.00',
                                tutor: String(row[14] || '').trim() || '',
                                programme: 'B.TECH',
                                status: 'ACTIVE',
                                role: 'STUDENT'
                            };
                        }

                        // VALIDATION LOGIC
                        const errors = [];
                        if (!student.name) errors.push("Missing Name");
                        if (!student.email) errors.push("Missing Email");
                        if (!student.studentId) errors.push("Missing Roll No");

                        // Email format
                        if (student.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(student.email)) {
                            errors.push("Invalid Email Format");
                        }

                        // Duplicate checks (Case Insensitive)
                        if (student.email) {
                            const emailLower = student.email.toLowerCase();
                            if (emailSet.has(emailLower)) errors.push("Duplicate Email in file");
                            emailSet.add(emailLower);
                        }
                        if (student.studentId) {
                            const rollUpper = student.studentId.toUpperCase();
                            if (rollSet.has(rollUpper)) errors.push("Duplicate Roll No in file");
                            rollSet.add(rollUpper);
                        }

                        // DOB Validation (YYYY-MM-DD or simple date check)
                        if (student.dateOfBirth) {
                            const d = new Date(student.dateOfBirth);
                            if (isNaN(d.getTime())) {
                                errors.push("Invalid DOB Format");
                            }
                        }

                        student.errors = errors;
                        student.isValid = errors.length === 0;
                        student.personalDetails = {
                            rollNo: student.studentId,
                            password: student.studentId
                        };
                        parsedStudents.push(student);
                    }

                    setParsedStudents(parsedStudents);
                    setParsedCount(parsedStudents.filter(s => s.isValid).length);
                    setUploadStep(2);
                } catch (error) {
                    console.error("Error parsing Excel file:", error);
                    showToast("Failed to parse file. Please ensure it's a valid Excel or CSV file.", "error");
                }
            };
            reader.readAsArrayBuffer(file);
        }
    };

    const confirmBulkUpload = async () => {
        try {
            const validOnes = parsedStudents.filter(s => s.isValid);
            if (validOnes.length > 0) {
                // Stripping internal UI properties before sending
                const finalData = validOnes.map(({ isValid, errors, ...rest }) => rest);
                await registrarAPI.bulkCreateStudents(finalData);
                const refreshed = await registrarAPI.getAllStudents();
                setStudents(refreshed);
            }
            setUploadStep(3);
        } catch (error) {
            console.error("Bulk upload failed:", error);
            showToast("Upload failed. Some records might already exist in the database.", "error");
        }
    };

    const resetBulk = () => {
        setUploadStep(1);
        setSelectedFile(null);
        setParsedCount(0);
        setIsBulkModalOpen(false);
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Student Directory</h1>
                    <p className="text-slate-500 text-sm">Manage and view all registered students.</p>
                </div>
                <div className="flex gap-3">
                    <Button variant="secondary" onClick={() => setIsBulkModalOpen(true)} className="gap-2">
                        <Upload size={18} /> Bulk Upload
                    </Button>
                    <Button onClick={() => setIsAddModalOpen(true)} className="gap-2">
                        <Plus size={18} /> Add Student
                    </Button>
                </div>
            </div>

            <Card className="p-4 overflow-visible">
                <div className="flex flex-col xl:flex-row gap-4 mb-6">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                        <Input
                            placeholder="Search by name, ID or email..."
                            className="pl-10"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <select
                            className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                            value={filters.academicYear}
                            onChange={(e) => setFilters({ ...filters, academicYear: e.target.value })}
                        >
                            <option value="all">All Current Years</option>
                            <option value="1st Year">1st Year</option>
                            <option value="2nd Year">2nd Year</option>
                            <option value="3rd Year">3rd Year</option>
                            <option value="4th Year">4th Year</option>
                        </select>
                        <select
                            className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                            value={filters.batch}
                            onChange={(e) => setFilters({ ...filters, batch: e.target.value })}
                        >
                            <option value="all">All Academic Years</option>
                            {batches.map(batch => (
                                <option key={batch.id} value={batch.yearLabel}>{batch.yearLabel}</option>
                            ))}
                        </select>
                        <select
                            className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                            value={filters.status || 'all'}
                            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                        >
                            <option value="all">All Statuses</option>
                            <option value="active">Active Students</option>
                            <option value="inactive">Inactive</option>
                            <option value="alumni">Past Students (Alumni)</option>
                        </select>
                        <Button variant="secondary" className="gap-2" onClick={() => setFilters({ academicYear: 'all', batch: 'all', status: 'all' })}>
                            <Filter size={18} /> Reset
                        </Button>
                    </div>
                </div>

                <div className="rounded-lg border border-slate-100 overflow-visible">
                    <Table className="overflow-visible" containerClassName="overflow-visible">
                        <TableHeader>
                            <TableHead>Student Name</TableHead>
                            <TableHead>Email Address</TableHead>
                            <TableHead>Academic Year</TableHead>
                            <TableHead>Current Year</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableHeader>
                        <TableBody>
                            {paginatedStudents.length > 0 ? (
                                paginatedStudents.map((student) => (
                                    <TableRow key={student.id} className={`${activeMenuId === student.id ? 'z-50 relative' : ''} hover:bg-slate-50/50 transition-colors`}>
                                        <TableCell className="py-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-xs">
                                                    {student.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <span className="font-medium text-slate-900 block">{student.name}</span>
                                                    <span className="text-xs text-slate-500 font-mono">{student.studentId || 'N/A'}</span>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-6">{student.email}</TableCell>
                                        <TableCell className="py-6">{student.batch || student.personalDetails?.batch || 'N/A'}</TableCell>
                                        <TableCell className="py-6">{student.currentYear || 'N/A'}</TableCell>
                                        <TableCell className="py-6">
                                            <StatusBadge status={student.status || 'active'}>
                                                {student.status === 'inactive' ? 'Inactive' : 'Active'}
                                            </StatusBadge>
                                        </TableCell>
                                        <TableCell className="text-right overflow-visible">
                                            <div className="flex justify-end items-center relative actions-menu-container">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => setActiveMenuId(activeMenuId === student.id ? null : student.id)}
                                                    className={activeMenuId === student.id ? 'bg-slate-100' : ''}
                                                >
                                                    <MoreVertical size={18} />
                                                </Button>

                                                {activeMenuId === student.id && (
                                                    <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl border border-slate-200 shadow-xl z-[100] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                                                        <div className="py-1">
                                                            <button
                                                                onClick={(e) => { e.stopPropagation(); handleEdit(student); }}
                                                                className="w-full px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-3 transition-colors"
                                                            >
                                                                <Edit2 size={16} className="text-slate-400" />
                                                                Edit Details
                                                            </button>
                                                            <button
                                                                onClick={(e) => { e.stopPropagation(); toggleStatus(student); }}
                                                                className={`w-full px-4 py-2.5 text-left text-sm ${student.status === 'inactive' ? 'text-green-600 hover:bg-green-50' : 'text-amber-600 hover:bg-amber-50'} flex items-center gap-3 transition-colors`}
                                                            >
                                                                {student.status === 'inactive' ? (
                                                                    <><UserCheck size={16} /> Activate Student</>
                                                                ) : (
                                                                    <><UserX size={16} /> Deactivate Student</>
                                                                )}
                                                            </button>
                                                            <div className="h-px bg-slate-100 my-1"></div>
                                                            <button
                                                                onClick={(e) => { e.stopPropagation(); handleDeleteClick(student); }}
                                                                className="w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-3 transition-colors"
                                                            >
                                                                <Trash2 size={16} />
                                                                Delete Student
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-12 text-slate-500">
                                        <div className="flex flex-col items-center justify-center">
                                            <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-3">
                                                <Search className="text-slate-400" size={24} />
                                            </div>
                                            <p className="font-medium text-slate-900">No students found</p>
                                            <p className="text-sm">Try adjusting your search or filters.</p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>

                {totalPages > 1 && (
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
                        <p className="text-sm text-slate-500">
                            Showing <span className="font-medium text-slate-900">{startIndex + 1}</span> to <span className="font-medium text-slate-900">{Math.min(startIndex + ITEMS_PER_PAGE, filteredStudents.length)}</span> of <span className="font-medium text-slate-900">{filteredStudents.length}</span> results
                        </p>
                        <div className="flex gap-2">
                            <Button
                                variant="secondary"
                                size="sm"
                                disabled={currentPage === 1}
                                onClick={() => setCurrentPage(p => p - 1)}
                            >
                                Previous
                            </Button>
                            <Button
                                variant="secondary"
                                size="sm"
                                disabled={currentPage === totalPages}
                                onClick={() => setCurrentPage(p => p + 1)}
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                )}
            </Card>

            {/* Single Add Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <Card className="w-full max-w-lg p-6 relative">
                        {/* ... (Existing modal content) ... */}
                        <button onClick={resetForm} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
                            <X size={20} />
                        </button>
                        {!generatedCreds ? (
                            <form onSubmit={handleCreate} className="space-y-6 max-h-[80vh] overflow-y-auto pr-2">
                                <div className="flex items-center justify-between mb-4 sticky top-0 bg-white z-10 pb-2 border-b border-slate-100">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-primary-50 text-primary-600 rounded-lg"><UserPlus size={24} /></div>
                                        <h2 className="text-xl font-bold text-slate-900">Register New Student</h2>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className={`w-3 h-3 rounded-full ${currentStep === 1 ? 'bg-primary-600' : 'bg-slate-200'}`}></div>
                                        <div className={`w-3 h-3 rounded-full ${currentStep === 2 ? 'bg-primary-600' : 'bg-slate-200'}`}></div>
                                    </div>
                                </div>

                                {currentStep === 1 ? (
                                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                                        {/* Personal Section */}
                                        <div className="space-y-4">
                                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Personal Information</h3>
                                            <Input label="Full Name" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                                            <div className="grid grid-cols-2 gap-4">
                                                <Input label="College Email" type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                                                <Input label="Phone Number" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <Input label="Date of Birth" type="date" value={formData.dob} onChange={(e) => setFormData({ ...formData, dob: e.target.value })} />
                                                <Input label="Password (Optional)" type="password" placeholder="Default: Roll No" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
                                            </div>
                                            <Input label="Home Address" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} />
                                        </div>

                                        {/* Academic Placement */}
                                        <div className="space-y-4">
                                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Academic Placement</h3>
                                            <div className="grid grid-cols-2 gap-4">
                                                <Input label="Roll Number" required value={formData.rollNo} onChange={(e) => setFormData({ ...formData, rollNo: e.target.value })} />
                                                <div className="space-y-1.5">
                                                    <label className="text-sm font-medium text-slate-700">Department</label>
                                                    <select
                                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 outline-none text-sm"
                                                        value={formData.department}
                                                        onChange={(e) => {
                                                            const val = e.target.value;
                                                            console.log("Selected Dept:", val);
                                                            setFormData({ ...formData, department: val });
                                                        }}
                                                    >
                                                        <option value="">Select Department</option>
                                                        {departments.map(dept => (
                                                            <option key={dept.id} value={dept.deptName}>{dept.deptName}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-1.5">
                                                    <label className="text-sm font-medium text-slate-700">Academic Year</label>
                                                    <select
                                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 outline-none text-sm"
                                                        value={formData.batch}
                                                        onChange={(e) => setFormData({ ...formData, batch: e.target.value })}
                                                    >
                                                        <option value="">Select Batch</option>
                                                        {batches.map(batch => (
                                                            <option key={batch.id} value={batch.yearLabel}>{batch.yearLabel}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label className="text-sm font-medium text-slate-700">Current Year</label>
                                                    <select
                                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 outline-none text-sm"
                                                        value={formData.year}
                                                        onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                                                    >
                                                        <option>1st Year</option>
                                                        <option>2nd Year</option>
                                                        <option>3rd Year</option>
                                                        <option>4th Year</option>
                                                    </select>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-3 gap-4">
                                                <div className="space-y-1.5">
                                                    <label className="text-sm font-medium text-slate-700">Semester</label>
                                                    <select
                                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 outline-none text-sm"
                                                        value={formData.semester}
                                                        onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                                                    >
                                                        {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={s}>{s}</option>)}
                                                    </select>
                                                </div>
                                                <Input label="Section" placeholder="A" value={formData.section} onChange={(e) => setFormData({ ...formData, section: e.target.value })} />
                                                <Input label="Overall CGPA" value={formData.cgpa} onChange={(e) => setFormData({ ...formData, cgpa: e.target.value })} />
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                                        <div className="space-y-4">
                                            <div className="flex justify-between items-center">
                                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Previous Academic History</h3>
                                                {academicHistory.length < parseInt(formData.semester) && (
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-8 text-[10px] font-bold text-primary-600 hover:bg-primary-50"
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

                                            {academicHistory.length === 0 ? (
                                                <div className="p-8 text-center border-2 border-dashed border-slate-100 rounded-2xl">
                                                    <p className="text-sm text-slate-500 mb-2">No academic history records added.</p>
                                                    <p className="text-[10px] text-slate-400 italic">Optional: Add results for previously completed semesters.</p>
                                                </div>
                                            ) : (
                                                <div className="space-y-4">
                                                    {academicHistory.map((record, index) => (
                                                        <div key={index} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl relative">
                                                            {index === academicHistory.length - 1 && (
                                                                <button
                                                                    type="button"
                                                                    className="absolute top-3 right-3 text-slate-400 hover:text-red-500 transition-colors"
                                                                    onClick={() => setAcademicHistory(academicHistory.filter((_, i) => i !== index))}
                                                                >
                                                                    <Trash2 size={14} />
                                                                </button>
                                                            )}

                                                            <div className="grid grid-cols-2 gap-4 mb-4">
                                                                <div className="space-y-1.5">
                                                                    <label className="text-[10px] font-bold text-slate-500 uppercase">Semester</label>
                                                                    <div className="w-full px-3 py-2 rounded-lg border border-slate-100 bg-white text-xs font-black text-primary-700">
                                                                        SEMESTER {record.semester}
                                                                    </div>
                                                                </div>
                                                                <div className="space-y-1.5">
                                                                    <label className="text-[10px] font-bold text-slate-500 uppercase">Semester GPA</label>
                                                                    <input
                                                                        type="text"
                                                                        placeholder="e.g. 8.50"
                                                                        className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs outline-none"
                                                                        value={record.gpa}
                                                                        onChange={(e) => {
                                                                            const updated = [...academicHistory];
                                                                            updated[index].gpa = e.target.value;
                                                                            setAcademicHistory(updated);
                                                                        }}
                                                                    />
                                                                </div>
                                                            </div>

                                                            {/* Subjects for this sem */}
                                                            <div className="space-y-2">
                                                                <label className="text-[10px] font-bold text-slate-500 uppercase flex justify-between items-center">
                                                                    Subjects / Courses
                                                                    <span className="text-[9px] font-normal lowercase">(Select from department catalog)</span>
                                                                </label>
                                                                <div className="flex gap-2">
                                                                    <select
                                                                        className="flex-1 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs outline-none"
                                                                        onChange={async (e) => {
                                                                            if (!e.target.value) return;
                                                                            const [code, name, credits] = e.target.value.split('|');
                                                                            const updated = [...academicHistory];
                                                                            if (!updated[index].courses.some(c => c.courseCode === code)) {
                                                                                updated[index].courses.push({
                                                                                    courseCode: code,
                                                                                    courseName: name,
                                                                                    credits: parseInt(credits),
                                                                                    gradePoint: 0.0,
                                                                                    letterGrade: 'A'
                                                                                });
                                                                                setAcademicHistory(updated);
                                                                            }
                                                                            e.target.value = "";
                                                                        }}
                                                                    >
                                                                        <option value="">Add a subject...</option>
                                                                        {(() => {
                                                                            const filtered = allCourses.filter(c => {
                                                                                const studentDept = (formData.department || "").toLowerCase().trim();
                                                                                const courseDept = (c.department?.deptName || "").toLowerCase().trim();
                                                                                const deptMatch = courseDept.includes(studentDept) || studentDept.includes(courseDept);
                                                                                const semMatch = !c.semester || c.semester === parseInt(record.semester);
                                                                                return deptMatch && semMatch;
                                                                            });

                                                                            if (filtered.length === 0) {
                                                                                return <option disabled>No courses found for {formData.department} (Sem {record.semester})</option>;
                                                                            }

                                                                            return filtered.map(c => (
                                                                                <option key={c.id} value={`${c.courseCode}|${c.courseName}|${c.credits}`}>
                                                                                    {c.courseCode} - {c.courseName} ({c.credits} Cr)
                                                                                </option>
                                                                            ));
                                                                        })()}
                                                                    </select>
                                                                </div>

                                                                <div className="space-y-1.5 mt-2">
                                                                    {record.courses.map((course, cIdx) => (
                                                                        <div key={cIdx} className="flex flex-col gap-2 bg-white p-3 rounded-lg border border-slate-100 shadow-sm animate-in fade-in zoom-in-95 duration-200">
                                                                            <div className="flex items-center justify-between">
                                                                                <div className="flex-1">
                                                                                    <span className="font-black text-slate-700 text-[11px]">{course.courseCode}</span>
                                                                                    <span className="text-slate-500 ml-2 text-[10px] font-bold">{course.courseName}</span>
                                                                                </div>
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() => {
                                                                                        const updated = [...academicHistory];
                                                                                        updated[index].courses = updated[index].courses.filter((_, i) => i !== cIdx);
                                                                                        setAcademicHistory(updated);
                                                                                    }}
                                                                                    className="text-slate-300 hover:text-red-500 transition-colors"
                                                                                >
                                                                                    <X size={14} />
                                                                                </button>
                                                                            </div>
                                                                            <div className="grid grid-cols-3 gap-3">
                                                                                <div className="space-y-1">
                                                                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Credits</label>
                                                                                    <input
                                                                                        type="number"
                                                                                        className="w-full bg-slate-50 border-none text-[10px] font-black rounded p-1.5 focus:ring-1 focus:ring-primary-100"
                                                                                        value={course.credits}
                                                                                        onChange={(e) => {
                                                                                            const updated = [...academicHistory];
                                                                                            updated[index].courses[cIdx].credits = parseInt(e.target.value) || 0;
                                                                                            setAcademicHistory(updated);
                                                                                        }}
                                                                                    />
                                                                                </div>
                                                                                <div className="space-y-1">
                                                                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Grade Pt</label>
                                                                                    <input
                                                                                        type="text"
                                                                                        placeholder="0.0"
                                                                                        className="w-full bg-slate-50 border-none text-[10px] font-black rounded p-1.5 focus:ring-1 focus:ring-primary-100"
                                                                                        value={course.gradePoint}
                                                                                        onChange={(e) => {
                                                                                            const updated = [...academicHistory];
                                                                                            const val = e.target.value;
                                                                                            updated[index].courses[cIdx].gradePoint = val;
                                                                                            updated[index].courses[cIdx].letterGrade = getLetterGrade(val);
                                                                                            setAcademicHistory(updated);
                                                                                        }}
                                                                                    />
                                                                                </div>
                                                                                <div className="space-y-1">
                                                                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Grade</label>
                                                                                    <div className="w-full bg-primary-100/50 text-primary-700 text-[10px] font-bold rounded p-1.5 text-center border border-primary-200/50">
                                                                                        {course.letterGrade || getLetterGrade(course.gradePoint)}
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                <div className="pt-4 flex justify-between gap-3 sticky bottom-0 bg-white z-10 py-2 border-t border-slate-100">
                                    <Button type="button" variant="ghost" onClick={resetForm}>Cancel</Button>
                                    <div className="flex gap-2">
                                        {currentStep === 2 && (
                                            <Button type="button" variant="secondary" onClick={() => setCurrentStep(1)}>Previous</Button>
                                        )}
                                        {currentStep === 1 ? (
                                            <Button
                                                type="button"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    if (!formData.name || !formData.email || !formData.rollNo || !formData.department) {
                                                        showToast("Please fill required fields (Name, Email, Roll No, Dept)", "error");
                                                        return;
                                                    }
                                                    setCurrentStep(2);
                                                }}
                                            >
                                                Next: Academic Data
                                            </Button>
                                        ) : (
                                            <Button type="submit">Complete Registration</Button>
                                        )}
                                    </div>
                                </div>
                            </form>
                        ) : (
                            <div className="text-center space-y-6 py-4">
                                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto"><Check size={32} /></div>
                                <h2 className="text-xl font-bold text-slate-900">Student Registered!</h2>
                                <div className="bg-slate-50 rounded-xl p-4 text-left border border-slate-200 space-y-3">
                                    <div className="flex justify-between"><span className="text-xs font-bold text-slate-500 uppercase">Email/Username</span><span className="font-black text-slate-900">{generatedCreds.username || generatedCreds.email}</span></div>
                                    <div className="flex justify-between"><span className="text-xs font-bold text-slate-500 uppercase">Default Password</span><span className="font-black text-primary-600">{generatedCreds.password}</span></div>
                                    <div className="flex justify-between"><span className="text-xs font-bold text-slate-500 uppercase">Roll Number</span><span className="font-black text-slate-900">{generatedCreds.rollNo}</span></div>
                                </div>
                                <Button onClick={resetForm} className="w-full">Done</Button>
                            </div>
                        )}
                    </Card>
                </div>
            )}

            {/* Bulk Upload Modal */}
            {isBulkModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <Card className="w-full max-w-2xl p-6 relative max-h-[90vh] overflow-y-auto">
                        <button onClick={resetBulk} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
                            <X size={20} />
                        </button>

                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-green-50 text-green-600 rounded-lg"><FileSpreadsheet size={24} /></div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">Bulk Student Import</h2>
                                <p className="text-sm text-slate-500">Upload an Excel/CSV file to create multiple accounts.</p>
                            </div>
                        </div>

                        <div className="mb-6 p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                            <h3 className="text-sm font-bold text-slate-700 flex items-center gap-2">
                                <AlertCircle size={14} className="text-primary-600" /> Required CSV Format:
                            </h3>
                            <code className="text-[10px] block bg-white p-3 border border-slate-100 rounded-lg text-slate-600 font-mono leading-relaxed">
                                Name, Email, Phone, DOB(YYYY-MM-DD), Address, RollNo, Department, Batch, Year, Sem, Section, CGPA, Tutor, [Password]
                            </code>
                            <p className="text-[10px] text-slate-500 italic">
                                * Password and academic details after Roll No are optional. System will use defaults if omitted.
                            </p>
                        </div>

                        {uploadStep === 1 && (
                            <div className="space-y-6">
                                <div
                                    className="border-2 border-dashed border-slate-300 rounded-xl p-10 text-center hover:border-primary-500 hover:bg-primary-50 transition-all cursor-pointer"
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <input type="file" ref={fileInputRef} className="hidden" accept=".csv,.xlsx,.xls" onChange={handleFileSelect} />
                                    <Upload size={40} className="mx-auto text-slate-400 mb-4" />
                                    <p className="font-medium text-slate-900">Click to upload or drag file here</p>
                                    <p className="text-xs text-slate-500 mt-2">Supported formats: .CSV, .XLSX</p>
                                </div>
                            </div>
                        )}

                        {uploadStep === 2 && (
                            <div className="space-y-6">
                                <div className="flex items-center gap-4 p-4 border border-slate-200 rounded-xl bg-slate-50">
                                    <FileSpreadsheet className="text-green-600" size={24} />
                                    <div className="flex-1">
                                        <p className="font-medium text-slate-900">{selectedFile?.name}</p>
                                        <p className="text-xs text-slate-500">{(selectedFile?.size / 1024).toFixed(1)} KB</p>
                                    </div>
                                    <StatusBadge status="success">Verified</StatusBadge>
                                </div>

                                {/* Preview Table */}
                                <div className="border border-slate-200 rounded-xl overflow-hidden">
                                    <div className="max-h-[300px] overflow-y-auto">
                                        <Table className="text-xs">
                                            <TableHeader className="bg-slate-50 sticky top-0 z-10">
                                                <TableHead className="py-2">Roll No</TableHead>
                                                <TableHead className="py-2">Name</TableHead>
                                                <TableHead className="py-2">Email</TableHead>
                                                <TableHead className="py-2">Status</TableHead>
                                            </TableHeader>
                                            <TableBody>
                                                {parsedStudents.map((s, idx) => (
                                                    <TableRow key={idx}>
                                                        <TableCell className="py-2 font-mono">{s.studentId || '---'}</TableCell>
                                                        <TableCell className="py-2">{s.name || '---'}</TableCell>
                                                        <TableCell className="py-2">{s.email || '---'}</TableCell>
                                                        <TableCell className="py-2">
                                                            {s.isValid ? (
                                                                <span className="text-green-600 flex items-center gap-1"><Check size={12} /> Valid</span>
                                                            ) : (
                                                                <span className="text-red-600 font-medium" title={s.errors.join(", ")}>
                                                                    {s.errors[0]} {s.errors.length > 1 && `(+${s.errors.length - 1})`}
                                                                </span>
                                                            )}
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </div>
                                </div>

                                <div className="space-y-2 px-1">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-500">Total Records</span>
                                        <span className="font-bold text-slate-900">{parsedStudents.length}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-500">Ready to Import</span>
                                        <span className="font-bold text-green-600">{parsedCount}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-500">Issues Found</span>
                                        <span className="font-bold text-red-500">{parsedStudents.length - parsedCount}</span>
                                    </div>
                                </div>

                                <div className="flex gap-3 pt-2">
                                    <Button variant="secondary" className="flex-1" onClick={() => { setUploadStep(1); setSelectedFile(null); }}>Back</Button>
                                    <Button
                                        className="flex-1"
                                        disabled={parsedCount === 0}
                                        onClick={confirmBulkUpload}
                                    >
                                        Import {parsedCount} Students
                                    </Button>
                                </div>
                            </div>
                        )}

                        {uploadStep === 3 && (
                            <div className="text-center py-8">
                                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Check size={32} />
                                </div>
                                <h3 className="text-2xl font-bold text-slate-900">Import Successful!</h3>
                                <p className="text-slate-500 mt-2">
                                    Successfully created <strong>{parsedCount}</strong> student accounts from
                                    <br />
                                    <span className="font-mono text-sm bg-slate-100 px-2 py-0.5 rounded">{selectedFile?.name}</span>
                                </p>
                                <Button onClick={resetBulk} className="mt-8 w-full max-w-xs">Return to Directory</Button>
                            </div>
                        )}
                    </Card>
                </div>
            )}

            {/* Edit Student Modal */}
            {isEditModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <Card className="w-full max-w-lg p-6 relative">
                        <button onClick={resetForm} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
                            <X size={20} />
                        </button>
                        <form onSubmit={handleUpdate} className="space-y-6 max-h-[80vh] overflow-y-auto pr-2">
                            <div className="flex items-center gap-3 mb-4 sticky top-0 bg-white z-10 pb-2">
                                <div className="p-2 bg-primary-50 text-primary-600 rounded-lg"><Edit2 size={24} /></div>
                                <h2 className="text-xl font-bold text-slate-900">Edit Student Details</h2>
                            </div>

                            <div className="space-y-6">
                                {/* Personal Section */}
                                <div className="space-y-4">
                                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Personal Information</h3>
                                    <Input label="Full Name" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                                    <div className="grid grid-cols-2 gap-4">
                                        <Input label="College Email" type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                                        <Input label="Phone Number" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
                                    </div>
                                    <Input label="Date of Birth" type="date" value={formData.dob} onChange={(e) => setFormData({ ...formData, dob: e.target.value })} />
                                    <Input label="Home Address" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} />
                                </div>

                                {/* Academic Section */}
                                <div className="space-y-4">
                                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Academic Placement</h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <Input label="Roll Number" required value={formData.rollNo} onChange={(e) => setFormData({ ...formData, rollNo: e.target.value })} />
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-slate-700">Department</label>
                                            <select
                                                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 outline-none text-sm"
                                                value={formData.department}
                                                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                                            >
                                                {departments.map(dept => (
                                                    <option key={dept.id} value={dept.deptName}>{dept.deptName}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-slate-700">Academic Year</label>
                                            <select
                                                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 outline-none text-sm"
                                                value={formData.batch}
                                                onChange={(e) => setFormData({ ...formData, batch: e.target.value })}
                                            >
                                                {batches.map(batch => (
                                                    <option key={batch.id} value={batch.yearLabel}>{batch.yearLabel}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-slate-700">Current Year</label>
                                            <select
                                                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 outline-none text-sm"
                                                value={formData.year}
                                                onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                                            >
                                                <option>1st Year</option>
                                                <option>2nd Year</option>
                                                <option>3rd Year</option>
                                                <option>4th Year</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-3 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-slate-700">Semester</label>
                                            <select
                                                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 outline-none text-sm"
                                                value={formData.semester}
                                                onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                                            >
                                                {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={s}>{s}</option>)}
                                            </select>
                                        </div>
                                        <Input label="Section" value={formData.section} onChange={(e) => setFormData({ ...formData, section: e.target.value })} />
                                        <Input label="Current CGPA" value={formData.cgpa} onChange={(e) => setFormData({ ...formData, cgpa: e.target.value })} />
                                    </div>

                                    <Input label="Class Tutor" value={formData.tutor} onChange={(e) => setFormData({ ...formData, tutor: e.target.value })} />
                                </div>
                            </div>

                            <div className="pt-4 flex justify-end gap-3 sticky bottom-0 bg-white z-10 py-2 border-t border-slate-100">
                                <Button type="button" variant="ghost" onClick={resetForm}>Cancel</Button>
                                <Button type="submit">Update Student Details</Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {isDeleteModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <Card className="w-full max-w-md p-6 relative">
                        <div className="text-center space-y-6 py-4">
                            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
                                <AlertCircle size={32} />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">Delete Student</h2>
                                <p className="text-slate-500 mt-2">
                                    Are you sure you want to delete <strong>{selectedStudent?.name}</strong>? This action cannot be undone.
                                </p>
                            </div>
                            <div className="flex gap-4">
                                <Button variant="secondary" className="flex-1" onClick={() => setIsDeleteModalOpen(false)}>Cancel</Button>
                                <Button variant="danger" className="flex-1 bg-red-600 hover:bg-red-700" onClick={confirmDelete}>Delete Student</Button>
                            </div>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
};

export default StudentList;
