import { useAuth } from '../../context/AuthContext';
import { Card, Badge, Button, Modal, Input } from '../../components/ui';
import { Mail, Phone, MapPin, Calendar, QrCode, Save, Camera, Download } from 'lucide-react';
import { useState, useEffect } from 'react';
import { reportAPI, studentAPI } from '../../lib/api';
import { useToast } from '../../context/ToastContext';

const StudentProfile = () => {
    const { user, updateUser } = useAuth();
    const { showToast } = useToast();
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [photoSrc, setPhotoSrc] = useState(null); // blob URL for profile photo
    const [formData, setFormData] = useState({
        phone: '',
        address: ''
    });

    // Load photo from MongoDB endpoint when studentId is available
    useEffect(() => {
        const studentId = user?.details?.studentId || user?.details?.rollNo;
        if (!studentId) return;

        const token = localStorage.getItem('scholar_token');
        const isAlumni = user?.role === 'ALUMNI';
        const photoUrl = isAlumni
            ? `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8060'}/students/alumni/${studentId}/photo`
            : `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8060'}/students/${studentId}/photo`;

        fetch(photoUrl, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => {
                if (res.ok) return res.blob();
                return null;
            })
            .then(blob => {
                if (blob) setPhotoSrc(URL.createObjectURL(blob));
            })
            .catch(() => { /* no photo yet */ });
    }, [user?.details?.studentId, user?.details?.rollNo, user?.role]);

    useEffect(() => {
        if (user?.details) {
            setFormData({
                phone: user.details.phone || '',
                address: user.details.address || ''
            });
        }
    }, [user]);

    const handleEditClick = () => {
        setFormData({
            phone: user?.details?.phone || '',
            address: user?.details?.address || ''
        });
        setIsEditModalOpen(true);
    };

    const handleSave = () => {
        updateUser(formData);
        setIsEditModalOpen(false);
    };

    const handleDownloadIDCard = async () => {
        if (!user) return;
        setIsGenerating(true);
        try {
            // Fetch the photo and convert to base64 for the PDF generator
            let photoBase64 = null;
            const studentId = user?.details?.studentId || user?.details?.rollNo;
            if (studentId) {
                try {
                    const token = localStorage.getItem('scholar_token');
                    const isAlumni = user?.role === 'ALUMNI';
                    const photoUrl = isAlumni
                        ? `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8060'}/students/alumni/${studentId}/photo`
                        : `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8060'}/students/${studentId}/photo`;

                    const photoRes = await fetch(photoUrl, {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    if (photoRes.ok) {
                        const blob = await photoRes.blob();
                        photoBase64 = await new Promise((resolve) => {
                            const reader = new FileReader();
                            reader.onloadend = () => resolve(reader.result);
                            reader.readAsDataURL(blob);
                        });
                    }
                } catch (e) {
                    console.warn("Could not fetch photo for ID card generation", e);
                }
            }

            const idCardData = {
                studentId: user.id.toString(),
                name: user.name,
                rollNo: user.details?.rollNo,
                department: user.details?.department,
                batch: user.details?.batch,
                academicYear: user.details?.academicYear,
                userType: user.role, // Pass user role for card header
                photoUrl: photoBase64 // Sent as base64 string
            };
            const report = await reportAPI.generateIDCard(idCardData);
            await reportAPI.downloadReport(report.id, `ID_Card_${user.details?.rollNo || user.id}.pdf`);
            showToast('ID Card generated and downloaded successfully!');
        } catch (error) {
            console.error('Failed to generate/download ID card:', error);
            showToast('Failed to generate or download ID card. Please try again.', 'error');
        } finally {
            setIsGenerating(false);
        }
    };

    const handlePhotoChange = async (e) => {
        const file = e.target.files[0];
        const studentId = user?.details?.studentId || user?.details?.rollNo;
        if (file && studentId) {
            try {
                const fd = new FormData();
                fd.append('file', file);

                if (user?.role === 'ALUMNI') {
                    await alumniAPI.uploadPhoto(studentId, fd);
                } else {
                    await studentAPI.uploadPhoto(studentId, fd);
                }

                // Refresh local blob URL to show the new photo immediately
                const blobUrl = URL.createObjectURL(file);
                setPhotoSrc(blobUrl);

                // Trigger global update so Header re-fetches the photo
                updateUser({ avatarLastUpdated: Date.now() }, true);

                showToast('Profile photo updated successfully!');
            } catch (error) {
                console.error('Error uploading photo', error);
                showToast('Failed to upload photo.', 'error');
            }
        }
    };

    const handleIdCardChange = async (e) => {
        // Feature removed as requested
        showToast('ID Card manual upload is disabled. Please use the Generate button.', 'info');
    };

    return (
        <div className="space-y-8">
            <header>
                <h1 className="text-3xl font-bold text-slate-900">My Profile</h1>
                <p className="text-slate-500 mt-1">Manage your personal information and digital identity.</p>
            </header>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Left Column - Digital ID */}
                <div className="lg:col-span-1">
                    <Card className="p-0 overflow-hidden relative group">
                        {/* Digital ID Face */}
                        <div className="bg-gradient-to-br from-primary-600 to-blue-700 p-6 text-white pb-12 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-32 bg-white opacity-5 rounded-full -mr-16 -mt-16"></div>
                            <div className="flex justify-between items-start mb-6 z-10 relative">
                                <div className="p-2 bg-white/10 rounded-lg backdrop-blur-sm">
                                    <span className="font-bold text-lg tracking-wider">SV-ID</span>
                                </div>
                                <img src="/logo-white.png" alt="" className="h-8 opacity-80" />
                            </div>

                            <div className="flex flex-col items-center z-10 relative">
                                <div className="relative group/avatar">
                                    <div className="w-24 h-24 rounded-full border-4 border-white/20 shadow-xl mb-4 p-1 bg-white/10 backdrop-blur-md overflow-hidden">
                                        {/* Photo from MongoDB or fallback initials */}
                                        {photoSrc ? (
                                            <img src={photoSrc} className="w-full h-full rounded-full object-cover" alt="Profile" />
                                        ) : (
                                            <div className="w-full h-full rounded-full bg-white/20 flex items-center justify-center text-2xl font-bold text-white">
                                                {user?.name?.charAt(0)?.toUpperCase() || '?'}
                                            </div>
                                        )}
                                        {/* Hover Overlay */}
                                        <label htmlFor="avatar-upload" className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover/avatar:opacity-100 transition-opacity cursor-pointer rounded-full mb-4">
                                            <Camera size={24} className="text-white" />
                                        </label>
                                    </div>
                                    <input
                                        type="file"
                                        id="avatar-upload"
                                        hidden
                                        accept="image/*"
                                        onChange={handlePhotoChange}
                                    />
                                </div>
                                <h3 className="text-xl font-bold">{user?.name}</h3>
                                <p className="text-primary-100 text-sm font-medium">{user?.details?.programme}</p>
                            </div>
                        </div>
                        <div className="bg-white p-6 -mt-6 rounded-t-3xl relative">
                            <div className="space-y-3">
                                <div className="flex justify-between items-center py-2 border-b border-slate-50">
                                    <span className="text-slate-500 text-xs font-bold tracking-wider">Roll No</span>
                                    <span className="text-slate-900 font-mono font-medium">{user?.details?.rollNo}</span>
                                </div>
                                <div className="flex justify-between items-center py-2 border-b border-slate-50">
                                    <span className="text-slate-500 text-xs font-bold tracking-wider">Academic Year</span>
                                    <span className="text-slate-900 font-medium">{user?.details?.batch || user?.details?.academicYear}</span>
                                </div>
                                <div className="flex justify-between items-center py-2 border-b border-slate-50">
                                    <span className="text-slate-500 text-xs font-bold tracking-wider">Current Year</span>
                                    <span className="text-slate-900 font-medium">{user?.details?.currentYear || 'N/A'}</span>
                                </div>
                                <div className="flex justify-between items-center py-2 border-b border-slate-50">
                                    <span className="text-slate-500 text-xs font-bold tracking-wider">Semester</span>
                                    <span className="text-slate-900 font-medium">{user?.details?.semester || 'N/A'}</span>
                                </div>
                                <div className="flex justify-between items-center py-2 border-b border-slate-50">
                                    <span className="text-slate-500 text-xs font-bold tracking-wider">Section</span>
                                    <span className="text-slate-900 font-black text-sm">{user?.details?.section || 'N/A'}</span>
                                </div>
                                <div className="flex justify-between items-center py-2 border-b border-slate-50">
                                    <span className="text-slate-500 text-xs font-bold tracking-wider">Tutor</span>
                                    <span className="text-slate-900 font-medium text-xs">{user?.details?.tutor || 'Not Assigned'}</span>
                                </div>
                                <div className="flex justify-between items-center py-2 border-b border-slate-50">
                                    <span className="text-slate-500 text-xs font-bold tracking-wider">Status</span>
                                    <Badge variant="success">Active Student</Badge>
                                </div>
                                <div className="flex justify-between items-center py-2">
                                    <span className="text-slate-500 text-xs font-bold tracking-wider">CGPA</span>
                                    <span className="text-primary-700 font-black text-lg">{user?.details?.cgpa || '0.00'}</span>
                                </div>
                            </div>
                            <div className="mt-6 flex justify-center">
                                <div className="p-2 bg-white border border-slate-200 rounded-xl shadow-inner">
                                    <QrCode size={96} className="text-slate-800" />
                                </div>
                            </div>
                            <p className="text-center text-xs text-slate-400 mt-2">Scan to verify identity</p>

                            <div className="mt-6">
                                <Button
                                    onClick={handleDownloadIDCard}
                                    disabled={isGenerating}
                                    className="w-full flex items-center justify-center gap-2 py-6 bg-slate-900 hover:bg-black"
                                >
                                    <Download size={18} />
                                    {isGenerating ? 'Generating...' : 'Download Digital ID'}
                                </Button>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Right Column - Details & Timeline */}
                <div className="lg:col-span-2 space-y-8">
                    <Card className="p-8">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="font-bold text-lg text-slate-900">Personal Information</h3>
                            <Button variant="secondary" size="sm" onClick={handleEditClick}>Edit Details</Button>
                        </div>
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-slate-500">Full Name</label>
                                <p className="text-base font-semibold text-slate-900">{user?.name}</p>
                            </div>
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-slate-500">Date of Birth</label>
                                <p className="text-base font-semibold text-slate-900">{user?.details?.dateOfBirth}</p>
                            </div>
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-slate-500">Email Address</label>
                                <div className="flex items-center gap-2">
                                    <Mail size={16} className="text-slate-400" />
                                    <p className="text-base font-semibold text-slate-900">{user?.email}</p>
                                </div>
                            </div>
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-slate-500">Phone</label>
                                <div className="flex items-center gap-2">
                                    <Phone size={16} className="text-slate-400" />
                                    <p className="text-base font-semibold text-slate-900">{user?.details?.phone}</p>
                                </div>
                            </div>
                            <div className="space-y-1 md:col-span-2">
                                <label className="text-sm font-medium text-slate-500">Address</label>
                                <div className="flex items-center gap-2">
                                    <MapPin size={16} className="text-slate-400" />
                                    <p className="text-base font-semibold text-slate-900">{user?.details?.address}</p>
                                </div>
                            </div>
                        </div>
                    </Card>

                    <Card className="p-8">
                        <h3 className="font-bold text-lg text-slate-900 mb-6">Academic Timeline</h3>
                        <div className="relative border-l-2 border-slate-100 pl-8 space-y-8 ml-3">
                            {(user?.details?.academicHistory || []).map((record, idx) => (
                                <div key={idx} className="relative">
                                    <div className="absolute -left-[41px] w-5 h-5 rounded-full border-4 border-white bg-primary-500 shadow-md shadow-primary-500/30"></div>
                                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-1">
                                        <h4 className="font-bold text-slate-900">Semester {record.semester}</h4>
                                        <Badge variant="outline" className="w-fit mt-1 sm:mt-0 text-[10px] py-0 px-2 h-5">{record.examMonthYear}</Badge>
                                    </div>
                                    <div className="mt-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                        <table className="w-full text-left text-xs">
                                            <thead>
                                                <tr className="text-slate-400 font-black tracking-widest uppercase">
                                                    <th className="pb-3">Code</th>
                                                    <th className="pb-3">Course</th>
                                                    <th className="pb-3 text-center">Cr</th>
                                                    <th className="pb-3 text-center">GP</th>
                                                    <th className="pb-3 text-right">Grd</th>
                                                </tr>
                                            </thead>
                                            <tbody className="text-slate-700 font-bold">
                                                {record.courses?.map((course, cIdx) => (
                                                    <tr key={cIdx} className="border-b border-white/50 last:border-0">
                                                        <td className="py-2.5 font-mono text-[10px]">{course.courseCode}</td>
                                                        <td className="py-2.5 max-w-[150px] truncate">{course.courseName}</td>
                                                        <td className="py-2.5 text-center">{course.credits}</td>
                                                        <td className="py-2.5 text-center">{course.gradePoint}</td>
                                                        <td className="py-2.5 text-right">
                                                            <span className={`px-2 py-0.5 rounded-md ${course.letterGrade === 'O' ? 'bg-orange-100 text-orange-700' :
                                                                course.letterGrade === 'A+' ? 'bg-blue-100 text-blue-700' :
                                                                    'bg-slate-200 text-slate-700'
                                                                }`}>
                                                                {course.letterGrade}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            ))}
                            {(!user?.details?.academicHistory || user.details.academicHistory.length === 0) && (
                                <div className="text-slate-400 text-sm font-medium italic">No academic records found for this student.</div>
                            )}
                        </div>
                    </Card>
                </div>
            </div>

            <Modal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                title="Edit Personal Details"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setIsEditModalOpen(false)}>Cancel</Button>
                        <Button onClick={handleSave}>
                            <Save size={18} />
                            Save Changes
                        </Button>
                    </>
                }
            >
                <div className="space-y-4">
                    <Input
                        label="Phone Number"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+1 234 567 890"
                    />
                    <div className="space-y-1.5">
                        <label className="text-sm font-medium text-slate-700 block">Address</label>
                        <textarea
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all bg-slate-50 focus:bg-white min-h-[100px] resize-none"
                            value={formData.address}
                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                            placeholder="Type your address here..."
                        />
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default StudentProfile;
