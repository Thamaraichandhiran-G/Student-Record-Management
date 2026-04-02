import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Card, Button, StatusBadge, Input } from '../../components/ui';
import { useToast } from '../../context/ToastContext';
import { FileText, Download, Eye, UploadCloud, CheckCircle2, X } from 'lucide-react';
import { documentAPI } from '../../lib/api';

const StudentDocuments = () => {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [docs, setDocs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('PENDING');

    useEffect(() => {
        const fetchDocs = async () => {
            const studentId = user.details?.rollNo || user.id;
            if (!studentId) return;
            try {
                const data = await documentAPI.getDocuments(studentId);
                setDocs(data);
            } catch (error) {
                console.error('Error fetching documents:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchDocs();
    }, [user?.id, user.details?.rollNo]);

    const [isUploading, setIsUploading] = useState(false);
    const [dragActive, setDragActive] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [documentTitle, setDocumentTitle] = useState('');
    const fileInputRef = useRef(null);

    const filteredDocs = docs.filter(doc => {
        const status = (doc.verificationStatus || doc.status || 'PENDING').toUpperCase();
        return status === activeTab;
    });

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setSelectedFile(e.dataTransfer.files[0]);
            setIsUploading(true);
        }
    };

    const handleChange = (e) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            setSelectedFile(e.target.files[0]);
            setIsUploading(true);
        }
    };

    const submitUpload = async () => {
        if (!selectedFile) return;
        if (!documentTitle.trim()) {
            showToast('Please enter a document title', 'error');
            return;
        }

        try {
            const formData = new FormData();
            formData.append('file', selectedFile);
            formData.append('studentId', user.details?.rollNo || user.id);
            formData.append('fileType', 'CERTIFICATE');
            formData.append('title', documentTitle);

            const data = await documentAPI.uploadDocument(formData);
            setDocs([data, ...docs]);
            setIsUploading(false);
            setSelectedFile(null);
            setDocumentTitle('');
            setActiveTab('PENDING');
            showToast('Document uploaded successfully!');
        } catch (error) {
            console.error('Error uploading document:', error);
            showToast('Failed to upload document.', 'error');
        }
    };

    if (loading) return <div className="flex items-center justify-center h-64">Loading Repository...</div>;

    return (
        <div className="space-y-8">
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Document Repository</h1>
                    <p className="text-slate-500 mt-1">Securely store and manage your academic documents.</p>
                </div>
                <Button onClick={() => setIsUploading(true)} className="shadow-lg shadow-primary-500/10">
                    <UploadCloud size={18} /> Upload Document
                </Button>
            </header>

            {/* Status Tabs */}
            <div className="flex bg-slate-100/50 p-1 rounded-2xl w-fit">
                {['PENDING', 'VERIFIED', 'REJECTED'].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-6 py-2.5 rounded-xl text-xs font-black tracking-widest transition-all duration-300 ${activeTab === tab ? 'bg-white text-slate-900 shadow-sm border border-slate-100' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {isUploading && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                    <Card className="w-full max-w-lg p-8 relative animate-in fade-in zoom-in duration-200 shadow-2xl">
                        <button
                            onClick={() => { setIsUploading(false); setSelectedFile(null); setDocumentTitle(''); }}
                            className="absolute top-6 right-6 text-slate-400 hover:text-slate-600 transition-colors"
                        >
                            <X size={20} />
                        </button>

                        <h2 className="text-2xl font-black text-slate-900 mb-6 tracking-tight">Upload New Document</h2>

                        {!selectedFile ? (
                            <div
                                className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 ${dragActive ? 'border-primary-500 bg-primary-50 scale-[0.98]' : 'border-slate-200 hover:border-primary-400 hover:bg-slate-50/50'}`}
                                onDragEnter={handleDrag}
                                onDragLeave={handleDrag}
                                onDragOver={handleDrag}
                                onDrop={handleDrop}
                            >
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    className="hidden"
                                    onChange={handleChange}
                                    accept=".pdf,.jpg,.jpeg,.png"
                                />
                                <div className="w-20 h-20 bg-primary-50 text-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner">
                                    <UploadCloud size={36} />
                                </div>
                                <p className="text-lg font-bold text-slate-900">Click to upload or drag and drop</p>
                                <p className="text-sm text-slate-500 mt-2">PDF, PNG or JPG (max. 10MB)</p>
                                <Button variant="secondary" size="sm" className="mt-8 px-8" onClick={() => fileInputRef.current?.click()}>
                                    Select File
                                </Button>
                            </div>
                        ) : (
                            <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-300">
                                <Input
                                    label="Document Title"
                                    placeholder="e.g. 1 sem mark sheet"
                                    value={documentTitle}
                                    onChange={(e) => setDocumentTitle(e.target.value)}
                                    required
                                    className="h-12 text-base"
                                />
                                <div className="flex items-center gap-4 p-5 bg-slate-50 rounded-2xl border border-slate-100 shadow-inner">
                                    <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-primary-600 shadow-sm">
                                        <FileText size={24} />
                                    </div>
                                    <div className="flex-1 overflow-hidden">
                                        <p className="font-bold text-slate-900 truncate">{selectedFile.name}</p>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-0.5">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                                    </div>
                                    <button onClick={() => setSelectedFile(null)} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                                        <X size={20} />
                                    </button>
                                </div>
                                <Button onClick={submitUpload} className="w-full h-12 text-sm font-black uppercase tracking-widest shadow-lg shadow-primary-500/20">
                                    Complete Upload
                                </Button>
                            </div>
                        )}
                    </Card>
                </div>
            )}

            {filteredDocs.length > 0 ? (
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8">
                    {filteredDocs.map(doc => {
                        const status = (doc.verificationStatus || doc.status || 'PENDING').toUpperCase();
                        return (
                            <Card key={doc.id} className="p-8 hover:shadow-[0_20px_50px_rgba(0,0,0,0.1)] transition-all duration-500 group border-0 ring-1 ring-slate-100">
                                <div className="flex items-start justify-between mb-8">
                                    <div className="p-4 bg-slate-50 text-slate-400 rounded-2xl group-hover:bg-primary-600 group-hover:text-white group-hover:rotate-6 transition-all duration-500 shadow-inner">
                                        <FileText size={28} />
                                    </div>
                                    <StatusBadge status={status} />
                                </div>

                                <h3 className="font-black text-xl text-slate-900 mb-1 truncate tracking-tight">{doc.documentTitle || doc.fileName}</h3>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-8">{doc.fileType} • {new Date(doc.uploadedAt).toLocaleDateString()}</p>

                                <div className="grid grid-cols-2 gap-4">
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        className="w-full h-11 rounded-xl text-[10px] font-black uppercase tracking-widest bg-slate-50 border-0"
                                        onClick={() => documentAPI.previewDocument(doc.id)}
                                    >
                                        <Eye size={16} /> Preview
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="w-full h-11 rounded-xl text-[10px] font-black uppercase tracking-widest border border-slate-100 hover:bg-slate-50"
                                        onClick={() => documentAPI.downloadDocument(doc.id, doc.documentTitle || doc.fileName)}
                                    >
                                        <Download size={16} /> Download
                                    </Button>
                                </div>

                                {/* Status Messages */}
                                {status === 'VERIFIED' && (
                                    <div className="mt-6 p-4 bg-green-50 rounded-2xl border border-green-100 flex items-center gap-3 text-green-700 animate-in fade-in slide-in-from-top-2 duration-500">
                                        <div className="p-1.5 bg-white rounded-full shadow-sm">
                                            <CheckCircle2 size={16} className="text-green-600" />
                                        </div>
                                        <span className="text-[11px] font-black uppercase tracking-widest">Officially Verified</span>
                                    </div>
                                )}
                                {status === 'REJECTED' && (
                                    <div className="mt-6 p-5 bg-red-50/50 rounded-2xl border border-red-100/50 animate-in fade-in slide-in-from-top-2 duration-500">
                                        <div className="flex items-center gap-2 mb-2">
                                            <X size={14} className="text-red-500" />
                                            <p className="text-[10px] font-black text-red-700 uppercase tracking-widest">Registrar Feedback</p>
                                        </div>
                                        <p className="text-xs text-red-600/80 leading-relaxed font-medium pl-5 border-l-2 border-red-200">
                                            {doc.rejectionReason || "Details inconsistent. Please re-upload valid document."}
                                        </p>
                                    </div>
                                )}
                            </Card>
                        );
                    })}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-20 bg-slate-50/50 rounded-[2rem] border-2 border-dashed border-slate-100">
                    <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center text-slate-200 shadow-sm mb-6">
                        <FileText size={40} />
                    </div>
                    <p className="text-lg font-bold text-slate-900">No {activeTab.toLowerCase()} documents</p>
                    <p className="text-sm text-slate-400 mt-1">Uploaded files will appear here after sorting.</p>
                </div>
            )}
        </div>
    );
};

export default StudentDocuments;
