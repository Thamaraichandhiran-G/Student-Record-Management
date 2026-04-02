import { useState, useEffect } from 'react';
import { Card, Button, Table, TableHeader, TableBody, TableHead, TableRow, TableCell, StatusBadge } from '../../components/ui';
import RejectionModal from '../../components/ui/RejectionModal';
import { FileText, CheckCircle, XCircle, Eye, Download, Trash2, User, Loader2, Send } from 'lucide-react';
import { registrarAPI, transcriptAPI, documentAPI, reportAPI, alumniAPI } from '../../lib/api';
import { useToast } from '../../context/ToastContext';

const TranscriptPreviewModal = ({ isOpen, onClose, request, student, onFinalize }) => {
    const { showToast } = useToast();
    const [generating, setGenerating] = useState(false);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [reportId, setReportId] = useState(null);

    if (!isOpen) return null;

    const handleGeneratePreview = async () => {
        setGenerating(true);
        try {
            const report = await reportAPI.generateTranscript(request.studentId);
            const blob = await reportAPI.fetchReportBlob(report.id);
            const url = window.URL.createObjectURL(blob);
            setPreviewUrl(url);
            setReportId(report.id);
        } catch (error) {
            console.error('Preview failed:', error);
            showToast('Failed to generate preview. Check if student has academic records.', 'error');
        } finally {
            setGenerating(false);
        }
    };

    const handleConfirmSend = async () => {
        if (!reportId) return;
        setGenerating(true);
        try {
            const blob = await reportAPI.fetchReportBlob(reportId);
            await onFinalize(request, blob);
            onClose();
        } catch (error) {
            console.error('Finalize failed:', error);
        } finally {
            setGenerating(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <Card className="w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border-0 rounded-[2rem]">
                <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <div>
                        <h2 className="text-2xl font-black text-slate-900 tracking-tight">Transcript Review</h2>
                        <p className="text-slate-500 text-sm font-medium">Review and finalize official document for {student?.name || 'Student'}.</p>
                    </div>
                    <Button variant="ghost" onClick={onClose} className="rounded-xl hover:bg-white text-slate-400">Close</Button>
                </div>

                <div className="flex-1 overflow-y-auto p-8 bg-white grid lg:grid-cols-2 gap-8">
                    <div className="space-y-8">
                        <section>
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Student Identification</h3>
                            <div className="space-y-3">
                                <div className="flex justify-between py-2 border-b border-slate-50">
                                    <span className="text-xs font-bold text-slate-500">Full Name</span>
                                    <span className="text-xs font-black text-slate-900">{student?.name}</span>
                                </div>
                                <div className="flex justify-between py-2 border-b border-slate-50">
                                    <span className="text-xs font-bold text-slate-500">Roll Number</span>
                                    <span className="text-xs font-black text-slate-900">{student?.studentId}</span>
                                </div>
                                <div className="flex justify-between py-2 border-b border-slate-50">
                                    <span className="text-xs font-bold text-slate-500">Programme</span>
                                    <span className="text-xs font-black text-slate-900">{student?.programme}</span>
                                </div>
                                <div className="flex justify-between py-2 border-b border-slate-50">
                                    <span className="text-xs font-bold text-slate-500">Batch</span>
                                    <span className="text-xs font-black text-slate-900">{student?.batch}</span>
                                </div>
                            </div>
                        </section>

                        <section>
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Request Specs</h3>
                            <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100">
                                <p className="text-xs font-black text-blue-900 mb-1">{request.type || request.requestType}</p>
                                <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Official Registration Document</p>
                            </div>
                        </section>

                        <div className="pt-4">
                            <Button
                                className="w-full py-6 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-primary-500/20 group"
                                onClick={handleGeneratePreview}
                                disabled={generating}
                            >
                                {generating ? <Loader2 className="animate-spin mr-2" size={16} /> : <Eye className="mr-2 group-hover:scale-110 transition-transform" size={16} />}
                                {previewUrl ? 'Regenerate Preview' : 'Generate Preview'}
                            </Button>
                        </div>
                    </div>

                    <div className="bg-slate-50 rounded-[2rem] border border-slate-100 flex items-center justify-center relative overflow-hidden min-h-[400px]">
                        {previewUrl ? (
                            <iframe src={previewUrl} className="w-full h-full border-0" title="Transcript Preview"></iframe>
                        ) : (
                            <div className="text-center p-8">
                                <FileText size={48} className="text-slate-200 mx-auto mb-4" />
                                <p className="text-slate-400 text-sm font-medium italic">Click "Generate Preview" to visualize the transcript document.</p>
                            </div>
                        )}
                        {generating && (
                            <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center">
                                <div className="text-center">
                                    <Loader2 className="animate-spin text-primary-600 mx-auto mb-3" size={32} />
                                    <p className="text-xs font-black text-slate-900 uppercase tracking-widest">Building PDF...</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-end gap-4">
                    <Button variant="ghost" onClick={onClose} className="font-bold text-slate-500">Cancel</Button>
                    <Button
                        className="bg-green-600 hover:bg-green-700 text-white font-black text-xs uppercase tracking-widest px-10 py-4 rounded-2xl shadow-xl shadow-green-500/20 group"
                        disabled={!previewUrl || generating}
                        onClick={handleConfirmSend}
                    >
                        <Send className="mr-2 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" size={16} />
                        Finalize & Send to Alumni
                    </Button>
                </div>
            </Card>
        </div>
    );
};

const DocumentVerification = () => {
    const { showToast } = useToast();
    const [activeTab, setActiveTab] = useState('documents');
    const [docs, setDocs] = useState([]);
    const [students, setStudents] = useState({}); // Lookup map: { studentId: profile }
    const [transcripts, setTranscripts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isRejectionModalOpen, setIsRejectionModalOpen] = useState(false);
    const [selectedDocument, setSelectedDocument] = useState(null);

    // Transcript Process State
    const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [pendingDocs, transcriptReqs, processedData, studentsList, alumniList] = await Promise.all([
                    registrarAPI.getPendingReviews(),
                    transcriptAPI.getRequests(),
                    registrarAPI.getProcessedReviews(),
                    registrarAPI.getAllStudents(),
                    alumniAPI.getAllProfiles().catch(() => [])
                ]);

                // Create student lookup map (students + alumni)
                const studentMap = {};
                if (Array.isArray(studentsList)) {
                    studentsList.forEach(s => {
                        studentMap[s.studentId] = s;
                    });
                }
                // Merge alumni profiles into the map (alumni override students if same ID)
                if (Array.isArray(alumniList)) {
                    alumniList.forEach(a => {
                        if (a.studentId && !studentMap[a.studentId]) {
                            studentMap[a.studentId] = { ...a, status: 'ALUMNI' };
                        }
                    });
                }
                setStudents(studentMap);
                setDocs([...pendingDocs, ...processedData]);
                setTranscripts(transcriptReqs);
            } catch (error) {
                console.error('Error fetching verification data:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleDocStatusChange = async (id, newStatus) => {
        if (newStatus === 'rejected') {
            const doc = docs.find(d => d.id === id);
            setSelectedDocument(doc);
            setIsRejectionModalOpen(true);
        } else {
            try {
                await documentAPI.verifyDocument(id, newStatus.toUpperCase());
                setDocs(docs.map(d => d.id === id ? { ...d, status: newStatus.toUpperCase(), verificationStatus: newStatus.toUpperCase(), verified: true } : d));
                showToast(`Document ${newStatus} successfully!`);
            } catch (error) {
                console.error('Failed to verify document:', error);
                showToast('Failed to update document status.', 'error');
            }
        }
    };

    const handleDocDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this document? This action cannot be undone.')) return;
        try {
            await documentAPI.deleteDocument(id);
            setDocs(docs.filter(d => d.id !== id));
            showToast('Document deleted successfully!');
        } catch (error) {
            console.error('Failed to delete document:', error);
            showToast('Failed to delete document.', 'error');
        }
    };

    const handleRejectionSubmit = async (feedback) => {
        if (selectedDocument) {
            try {
                await documentAPI.verifyDocument(selectedDocument.id, 'REJECTED', feedback);
                setDocs(docs.map(d =>
                    d.id === selectedDocument.id
                        ? { ...d, status: 'REJECTED', verificationStatus: 'REJECTED', rejectionReason: feedback, verified: false }
                        : d
                ));
                showToast('Document rejected.');
            } catch (error) {
                console.error('Failed to reject document:', error);
                showToast('Failed to reject document.', 'error');
            }
            setSelectedDocument(null);
            setIsRejectionModalOpen(false);
        }
    };

    const handleTranscriptStatusChange = async (id, newStatus) => {
        try {
            await transcriptAPI.updateStatus(id, newStatus);
            setTranscripts(transcripts.map(t => (t.requestId === id || t.id === id) ? { ...t, status: newStatus } : t));
            showToast(`Transcript request status updated to ${newStatus}`);
        } catch (error) {
            showToast('Failed to update transcript status.', 'error');
        }
    };

    const handleFinalizeTranscript = async (request, pdfBlob) => {
        try {
            const studentId = request.studentId;
            const requestId = request.requestId || request.id;

            // 1. Upload as verified document
            await documentAPI.uploadDocumentBlob(
                studentId,
                'OFFICIAL_TRANSCRIPT',
                `Official Transcript - ${requestId}`,
                pdfBlob,
                'VERIFIED'
            );

            // 2. Update Transcript Request Status
            await transcriptAPI.updateStatus(requestId, 'COMPLETED');

            // 3. Update local state
            setTranscripts(transcripts.map(t => (t.requestId === requestId || t.id === requestId) ? { ...t, status: 'COMPLETED' } : t));

            showToast('Transcript sent to Alumni and saved in verified documents.');
        } catch (error) {
            console.error('Finalization failed:', error);
            showToast('Failed to finalize transcript.', 'error');
            throw error;
        }
    };

    const pendingDocs = docs.filter(d => (d.verificationStatus || d.status || '').toLowerCase() === 'pending');
    const processedDocs = docs.filter(d => (d.verificationStatus || d.status || '').toLowerCase() !== 'pending');

    const getStudentDisplay = (studentId) => {
        const s = students[studentId];
        if (!s) return { name: 'Unknown', rollNo: studentId, status: 'Unknown' };

        // Determine status/year display
        let academicInfo = s.batch || s.currentYear || '-';
        if (s.status === 'ALUMNI') {
            academicInfo = 'ALUMNI';
        }

        return {
            name: s.name || 'Not Provided',
            rollNo: s.studentId,
            status: academicInfo
        };
    };

    if (loading) return <div className="flex items-center justify-center h-64">Loading Verification Center...</div>;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Verification Center</h1>
                    <p className="text-slate-500 mt-2 font-medium">Streamlined document review and transcript processing.</p>
                </div>
                <div className="flex items-center gap-6 bg-slate-50 p-6 rounded-3xl border border-slate-100 shadow-sm">
                    <div className="text-center">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-3">Pending Tasks</p>
                        <p className="text-3xl font-black text-slate-900 mt-1">{pendingDocs.length + transcripts.filter(t => t.status === 'pending').length}</p>
                    </div>
                </div>
            </div>

            <div className="flex bg-slate-100/50 p-1.5 rounded-2xl w-fit">
                <button
                    onClick={() => setActiveTab('documents')}
                    className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'documents' ? 'bg-white shadow-md text-slate-900' : 'text-slate-400 hover:text-slate-600'}`}
                >
                    Documents
                </button>
                <button
                    onClick={() => setActiveTab('transcripts')}
                    className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'transcripts' ? 'bg-white shadow-md text-slate-900' : 'text-slate-400 hover:text-slate-600'}`}
                >
                    Transcript Requests
                </button>
            </div>

            {activeTab === 'documents' ? (
                <div className="space-y-12">
                    <Card className="p-0 overflow-hidden border-0 shadow-2xl shadow-slate-200/50 rounded-[2rem]">
                        <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                            <h3 className="font-black text-slate-900 uppercase tracking-tighter text-lg">Pending Documents ({pendingDocs.length})</h3>
                        </div>
                        <Table className="border-0">
                            <TableHeader className="bg-white">
                                <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400 px-8 py-6">Document</TableHead>
                                <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400">Student Info</TableHead>
                                <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400">Status/Year</TableHead>
                                <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400">Date</TableHead>
                                <TableHead className="text-right font-black text-[10px] uppercase tracking-widest text-slate-400 px-8">Actions</TableHead>
                            </TableHeader>
                            <TableBody>
                                {pendingDocs.length > 0 ? (
                                    pendingDocs.map((doc) => {
                                        const stu = getStudentDisplay(doc.studentId);
                                        return (
                                            <TableRow key={doc.id} className="hover:bg-slate-50/50 transition-all duration-300 group">
                                                <TableCell className="px-8 py-6">
                                                    <div className="flex items-center gap-4">
                                                        <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl shadow-inner group-hover:scale-110 transition-transform">
                                                            <FileText size={20} />
                                                        </div>
                                                        <div>
                                                            <p className="font-black text-slate-900 leading-tight truncate max-w-[200px]">{doc.documentTitle || doc.fileName}</p>
                                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{(doc.fileSize / 1024 / 1024).toFixed(2)} MB</p>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                                                            <User size={14} />
                                                        </div>
                                                        <div>
                                                            <p className="text-xs font-black text-slate-900">{stu.name}</p>
                                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{stu.rollNo}</p>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full ${stu.status === 'ALUMNI' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                                                        {stu.status}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="text-[10px] font-black uppercase tracking-widest text-slate-400">{new Date(doc.uploadedAt).toLocaleDateString()}</TableCell>
                                                <TableCell className="text-right px-8">
                                                    <div className="flex justify-end gap-1.5">
                                                        <Button variant="ghost" size="icon" className="text-primary-600 hover:bg-primary-50 rounded-xl" title="Quick Preview" onClick={() => documentAPI.previewDocument(doc.id)}>
                                                            <Eye size={18} />
                                                        </Button>
                                                        <Button variant="ghost" size="icon" className="text-slate-600 hover:bg-slate-50 rounded-xl" title="Download" onClick={() => documentAPI.downloadDocument(doc.id, doc.documentTitle || doc.fileName)}>
                                                            <Download size={18} />
                                                        </Button>
                                                        <Button variant="ghost" size="icon" className="text-green-600 hover:bg-green-50 rounded-xl" title="Verify" onClick={() => handleDocStatusChange(doc.id, 'verified')}>
                                                            <CheckCircle size={18} />
                                                        </Button>
                                                        <Button variant="ghost" size="icon" className="text-red-600 hover:bg-red-50 rounded-xl" title="Reject" onClick={() => handleDocStatusChange(doc.id, 'rejected')}>
                                                            <XCircle size={18} />
                                                        </Button>
                                                        <Button variant="ghost" size="icon" className="text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl" onClick={() => handleDocDelete(doc.id)}>
                                                            <Trash2 size={18} />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-24 text-slate-400">
                                            <div className="flex flex-col items-center animate-in fade-in zoom-in duration-500">
                                                <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6 shadow-inner">
                                                    <CheckCircle size={40} className="text-slate-200" />
                                                </div>
                                                <p className="font-black text-xl text-slate-900 tracking-tight">Zero Pending Documents</p>
                                                <p className="text-sm mt-1 font-medium italic">Everything is strictly organized.</p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </Card>

                    <div className="space-y-6">
                        <div className="flex items-center justify-between px-2">
                            <h3 className="font-black text-slate-900 uppercase tracking-widest text-xs">Recently Processed</h3>
                        </div>
                        <Card className="p-0 overflow-hidden border-0 shadow-sm ring-1 ring-slate-100 rounded-3xl">
                            <Table>
                                <TableHeader className="bg-slate-50/20">
                                    <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400 px-8 py-5">Document</TableHead>
                                    <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400">Student Info</TableHead>
                                    <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400">Processed Time</TableHead>
                                    <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400">Outcome</TableHead>
                                    <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400">Feedback</TableHead>
                                    <TableHead className="text-right font-black text-[10px] uppercase tracking-widest text-slate-400 px-8">Actions</TableHead>
                                </TableHeader>
                                <TableBody>
                                    {processedDocs.length > 0 ? (
                                        processedDocs.slice(0, 10).map(doc => {
                                            const stu = getStudentDisplay(doc.studentId);
                                            return (
                                                <TableRow key={doc.id} className="opacity-80 hover:opacity-100 transition-all duration-300">
                                                    <TableCell className="px-8 font-black text-slate-900 text-sm">{doc.documentTitle || doc.fileName}</TableCell>
                                                    <TableCell>
                                                        <div className="flex flex-col">
                                                            <span className="text-[11px] font-black text-slate-900">{stu.name}</span>
                                                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">{stu.rollNo} • {stu.status}</span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                                        {doc.verifiedAt ? new Date(doc.verifiedAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : '-'}
                                                    </TableCell>
                                                    <TableCell><StatusBadge status={doc.verificationStatus || doc.status} /></TableCell>
                                                    <TableCell>
                                                        {doc.rejectionReason ? (
                                                            <span className="text-[10px] font-black text-red-600 bg-red-50 px-3 py-1 rounded-full uppercase tracking-widest">{doc.rejectionReason}</span>
                                                        ) : (
                                                            <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">No Feedback</span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-right px-8">
                                                        <div className="flex justify-end gap-2">
                                                            <Button variant="ghost" size="sm" className="font-black text-[9px] uppercase tracking-widest rounded-xl hover:bg-slate-100" onClick={() => documentAPI.previewDocument(doc.id)}>Review</Button>
                                                            <Button variant="ghost" size="sm" className="font-black text-[9px] uppercase tracking-widest text-red-500 hover:bg-red-50 rounded-xl" onClick={() => handleDocDelete(doc.id)}>Delete</Button>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={5} className="text-center py-12 text-slate-400 text-[10px] font-black uppercase tracking-widest italic">History currently empty.</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </Card>
                    </div>
                </div>
            ) : (
                <Card className="overflow-hidden border-0 shadow-2xl shadow-slate-200/50 rounded-[2rem]">
                    <Table>
                        <TableHeader className="bg-slate-50/50">
                            <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400 px-8 py-6">Request ID</TableHead>
                            <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400">Student Info</TableHead>
                            <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400">Request Type</TableHead>
                            <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400">Status</TableHead>
                            <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400">Payment</TableHead>
                            <TableHead className="text-right font-black text-[10px] uppercase tracking-widest text-slate-400 px-8">Execution</TableHead>
                        </TableHeader>
                        <TableBody>
                            {transcripts.map((t) => {
                                const stu = getStudentDisplay(t.studentId);
                                return (
                                    <TableRow key={t.id} className="hover:bg-slate-50/50 transition-colors">
                                        <TableCell className="px-8 font-mono text-[10px] font-black text-slate-400 uppercase">#{t.requestId || t.id.substring(0, 8)}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                                                    <User size={14} />
                                                </div>
                                                <div>
                                                    <p className="font-black text-slate-900 text-xs">{stu.name}</p>
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{stu.rollNo}</p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-[10px] font-black uppercase tracking-widest text-slate-600">{t.requestType || t.type}</TableCell>
                                        <TableCell>
                                            <StatusBadge status={t.status === 'PROCESSING' ? 'warning' : t.status === 'COMPLETED' ? 'success' : 'neutral'}>
                                                {t.status}
                                            </StatusBadge>
                                        </TableCell>
                                        <TableCell>
                                            <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${t.paymentStatus === 'PAID' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                {t.paymentStatus}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-right px-8">
                                            {((t.status?.toUpperCase() === 'PENDING' || t.status?.toUpperCase() === 'PROCESSING') && t.paymentStatus?.toUpperCase() === 'PAID') && (
                                                <Button
                                                    size="sm"
                                                    className="font-black text-[9px] uppercase tracking-widest rounded-xl shadow-lg shadow-primary-500/10 px-6 py-2"
                                                    onClick={() => {
                                                        setSelectedRequest(t);
                                                        setIsPreviewModalOpen(true);
                                                    }}
                                                >
                                                    Review & Generate
                                                </Button>
                                            )}
                                            {t.status?.toUpperCase() === 'COMPLETED' && (
                                                <div className="flex items-center justify-end gap-2 text-green-600">
                                                    <CheckCircle size={14} />
                                                    <span className="text-[10px] font-black uppercase tracking-widest">Transcript Sent</span>
                                                </div>
                                            )}
                                            {t.paymentStatus?.toUpperCase() !== 'PAID' && (
                                                <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest italic">Awaiting Payment</span>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </Card>
            )}

            <RejectionModal
                isOpen={isRejectionModalOpen}
                onClose={() => setIsRejectionModalOpen(false)}
                onSubmit={handleRejectionSubmit}
                documentTitle={selectedDocument?.documentTitle || selectedDocument?.fileName}
            />

            <TranscriptPreviewModal
                isOpen={isPreviewModalOpen}
                onClose={() => setIsPreviewModalOpen(false)}
                request={selectedRequest}
                student={students[selectedRequest?.studentId]}
                onFinalize={handleFinalizeTranscript}
            />
        </div>
    );
};

export default DocumentVerification;
