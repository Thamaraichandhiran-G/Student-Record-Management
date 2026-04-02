import { useState, useEffect } from 'react';
import { Card, Button, Modal, Input, Badge, StatusBadge, Table, TableHeader, TableBody, TableRow, TableCell, TableHead } from '../../components/ui';
import { CheckCircle2, XCircle, Search, Eye, Calendar, FileText, User, Mail, Phone, GraduationCap, MapPin, MessageSquare, Database } from 'lucide-react';
import { authAPI, studentAPI, registrarAPI, alumniAPI } from '../../lib/api';
import { useToast } from '../../context/ToastContext';

const RegistrarAlumniRequests = () => {
    const { showToast } = useToast();
    const [requests, setRequests] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [graduatedData, setGraduatedData] = useState(null);
    const [isVerifying, setIsVerifying] = useState(false);
    const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
    const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
    const [remarks, setRemarks] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Fetch pending alumni on mount
    useEffect(() => {
        fetchPendingAlumni();
    }, []);

    const fetchPendingAlumni = async () => {
        try {
            setLoading(true);
            const data = await authAPI.getPendingAlumni();
            setRequests(data);
        } catch (err) {
            setError('Failed to load pending alumni requests');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const filteredRequests = requests.filter(req =>
        (req.email && req.email.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const handleReview = async (request) => {
        setSelectedRequest(request);
        setGraduatedData(null);
        setIsReviewModalOpen(true);

        if (request.rollNo) {
            try {
                setIsVerifying(true);
                const data = await studentAPI.getGraduatedStudent(request.rollNo);
                setGraduatedData(data);
            } catch (err) {
                if (err.response && err.response.status === 404) {
                    console.log('Matching graduated student not found in records.');
                } else {
                    console.error('API Error during verification:', err);
                    showToast('Verification service error: ' + (err.response?.data?.message || err.message), 'error');
                }
            } finally {
                setIsVerifying(false);
            }
        }
    };

    const handleApprove = async () => {
        try {
            // 1. Approve in Auth Service
            await authAPI.approveAlumni(selectedRequest.id);

            // 2. Create Alumni Profile in alumni_profiles collection if graduated data was found
            if (graduatedData) {
                const alumniProfileData = {
                    studentId: graduatedData.studentId,
                    userId: selectedRequest.id,
                    name: graduatedData.name,
                    email: selectedRequest.email, // Use registration email (personal/gmail)
                    phone: graduatedData.phone,
                    address: graduatedData.address,
                    dateOfBirth: graduatedData.dateOfBirth,
                    enrollmentDate: graduatedData.enrollmentDate,
                    programme: graduatedData.programme,
                    department: graduatedData.department,
                    batch: selectedRequest.batch,
                    section: graduatedData.section,
                    tutor: graduatedData.tutor,
                    currentYear: 'ALUMNI',
                    cgpa: graduatedData.cgpa,
                    status: 'ALUMNI',
                    isApproved: true,
                    approvedAt: new Date().toISOString(),
                    academicHistory: graduatedData.academicHistory,
                    personalDetails: {
                        ...(graduatedData.personalDetails || {}),
                        isApprovedAlumni: true,
                        approvedAt: new Date().toISOString()
                    }
                };

                try {
                    await alumniAPI.createProfile(alumniProfileData);
                    console.log('Alumni profile created in alumni_profiles collection');
                } catch (profileErr) {
                    console.error('Failed to create alumni profile:', profileErr);
                    // We don't block the UI here as the auth is already approved
                }
            }

            // Refresh the list
            await fetchPendingAlumni();
            setIsReviewModalOpen(false);
            setSelectedRequest(null);
            setGraduatedData(null);
            showToast('Alumni account approved successfully', 'success');
        } catch (err) {
            showToast('Failed to approve alumni: ' + (err.response?.data?.message || err.message), 'error');
        }
    };

    const handleReject = () => {
        setIsRejectModalOpen(true);
    };

    const confirmReject = async () => {
        try {
            await authAPI.rejectAlumni(selectedRequest.id);
            // Refresh the list
            await fetchPendingAlumni();
            setIsRejectModalOpen(false);
            setIsReviewModalOpen(false);
            setRemarks('');
            setSelectedRequest(null);
        } catch (err) {
            showToast('Failed to reject alumni: ' + (err.response?.data?.message || err.message), 'error');
        }
    };

    return (
        <div className="space-y-8">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Alumni Registration Requests</h1>
                    <p className="text-slate-500 mt-1">Review and verify applications for alumni accounts.</p>
                </div>
            </header>

            <Card className="p-0 overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                    <div className="relative max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <Input
                            placeholder="Search by email..."
                            className="pl-10 bg-white"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="p-8 text-center text-slate-500">Loading pending alumni...</div>
                ) : error ? (
                    <div className="p-8 text-center text-red-500">{error}</div>
                ) : filteredRequests.length === 0 ? (
                    <div className="p-8 text-center text-slate-500">No pending alumni requests</div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableHead>Email</TableHead>
                            <TableHead>User Type</TableHead>
                            <TableHead>Account Status</TableHead>
                            <TableHead>Created At</TableHead>
                            <TableHead className="text-right">Action</TableHead>
                        </TableHeader>
                        <TableBody>
                            {filteredRequests.map((request) => (
                                <TableRow key={request.id}>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-xs">
                                                {request.email.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-900">{request.email}</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>{request.userType || 'ALUMNI'}</TableCell>
                                    <TableCell>
                                        <StatusBadge status={request.accountStatus?.toLowerCase() || 'pending'}>
                                            {request.accountStatus || 'PENDING'}
                                        </StatusBadge>
                                    </TableCell>
                                    <TableCell>{new Date(request.createdAt).toLocaleDateString()}</TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            onClick={() => handleReview(request)}
                                        >
                                            <Eye size={16} />
                                            Review
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </Card>

            {/* Review Modal */}
            <Modal
                isOpen={isReviewModalOpen}
                onClose={() => setIsReviewModalOpen(false)}
                title="Review Alumni Application"
                size="lg"
            >
                {selectedRequest && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Registered Info */}
                            <div className="space-y-4">
                                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                    <User size={16} /> Registration Details
                                </h4>
                                <div className="space-y-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Full Name</span>
                                        <span className="text-sm font-medium text-slate-900">{selectedRequest.name || 'N/A'}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Roll Number</span>
                                        <span className="text-sm font-bold text-primary-600">{selectedRequest.rollNo || 'N/A'}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Email</span>
                                        <span className="text-sm text-slate-700">{selectedRequest.email}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Department</span>
                                        <span className="text-sm text-slate-700">{selectedRequest.department || 'N/A'}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Batch</span>
                                        <span className="text-sm text-slate-700">{selectedRequest.batch || 'N/A'}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Graduated DB Info */}
                            <div className="space-y-4">
                                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                    <Database size={16} /> Database Match
                                </h4>
                                {isVerifying ? (
                                    <div className="p-8 text-center bg-blue-50/50 rounded-xl border border-blue-100">
                                        <div className="animate-spin w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full mx-auto mb-2"></div>
                                        <p className="text-xs text-blue-600 font-medium">Verifying Roll No...</p>
                                    </div>
                                ) : graduatedData ? (
                                    <div className="space-y-3 p-4 bg-green-50 rounded-xl border border-green-100">
                                        <div className="flex items-center gap-2 text-green-700 mb-2">
                                            <CheckCircle2 size={16} />
                                            <span className="text-xs font-bold uppercase tracking-wide">FOUND IN GRADUATED DB</span>
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-bold text-green-800/50 uppercase tracking-tight">System Name</span>
                                            <span className="text-sm font-medium text-green-900">{graduatedData.name}</span>
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-bold text-green-800/50 uppercase tracking-tight">Programme</span>
                                            <span className="text-sm text-green-900">{graduatedData.programme}</span>
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-bold text-green-800/50 uppercase tracking-tight">Current Status</span>
                                            <span className="text-sm text-green-900">{graduatedData.status}</span>
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-bold text-green-800/50 uppercase tracking-tight">CGPA</span>
                                            <span className="text-sm font-bold text-green-900">{graduatedData.cgpa}</span>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="p-8 text-center bg-red-50 rounded-xl border border-red-100">
                                        <XCircle size={24} className="text-red-400 mx-auto mb-2" />
                                        <p className="text-xs text-red-600 font-bold uppercase tracking-wide">NO MATCH FOUND</p>
                                        <p className="text-[10px] text-red-500 mt-1">Roll number not found in past-out records.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {graduatedData && graduatedData.academicHistory && (
                            <div className="space-y-3">
                                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                    <GraduationCap size={16} /> Academic History (DB Record)
                                </h4>
                                <div className="max-h-40 overflow-y-auto border border-slate-100 rounded-xl">
                                    <Table>
                                        <TableHeader>
                                            <TableHead className="py-2">Sem</TableHead>
                                            <TableHead className="py-2">Academic Year</TableHead>
                                            <TableHead className="py-2">GPA</TableHead>
                                        </TableHeader>
                                        <TableBody>
                                            {graduatedData.academicHistory.map((record, idx) => (
                                                <TableRow key={idx}>
                                                    <TableCell className="py-2">{record.semester}</TableCell>
                                                    <TableCell className="py-2">{record.academicYear}</TableCell>
                                                    <TableCell className="py-2 font-bold">{record.gpa}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            </div>
                        )}

                        <div className="flex gap-3 pt-6 border-t border-slate-100">
                            <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={handleApprove}>
                                <CheckCircle2 size={18} />
                                Approve Account
                            </Button>
                            <Button variant="danger" className="flex-1" onClick={handleReject}>
                                <XCircle size={18} />
                                Reject Application
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Rejection Remarks Modal */}
            <Modal
                isOpen={isRejectModalOpen}
                onClose={() => setIsRejectModalOpen(false)}
                title="Reject Application"
                size="sm"
            >
                <div className="space-y-4">
                    <p className="text-sm text-slate-600">Please provide a reason for rejecting this application. This will be sent to the applicant.</p>
                    <div className="space-y-1.5">
                        <label className="text-sm font-medium text-slate-700 block flex items-center gap-2">
                            <MessageSquare size={16} className="text-slate-400" />
                            Rejection Remarks
                        </label>
                        <textarea
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all bg-slate-50 focus:bg-white min-h-[100px] resize-none"
                            value={remarks}
                            onChange={(e) => setRemarks(e.target.value)}
                            placeholder="Type remarks here..."
                        />
                    </div>
                    <div className="flex gap-3 pt-4">
                        <Button variant="ghost" className="flex-1" onClick={() => setIsRejectModalOpen(false)}>Cancel</Button>
                        <Button variant="danger" className="flex-1" onClick={confirmReject} disabled={!remarks.trim()}>
                            Confirm Rejection
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default RegistrarAlumniRequests;
