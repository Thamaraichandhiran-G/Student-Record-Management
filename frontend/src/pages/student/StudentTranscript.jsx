
import React, { useState } from 'react';
import { Card, Button, Input, StatusBadge } from '../../components/ui';
import { FileText, CreditCard, Clock, CheckCircle2, ShieldCheck, Wallet, ArrowRight, ArrowLeft, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { transcriptAPI, reportAPI } from '../../lib/api';

const StudentTranscript = () => {
    const { showToast } = useToast();
    const [step, setStep] = useState(1); // 1: Form, 2: Payment, 3: Success
    const [isLoading, setIsLoading] = useState(false);
    const [copies, setCopies] = useState(1);
    const [details, setDetails] = useState({
        type: 'Official Transcript',
        delivery: 'digital',
        address: ''
    });

    const [currentRequestId, setCurrentRequestId] = useState(null);

    const [requests, setRequests] = useState([]);
    const { user } = useAuth(); // Assuming useAuth provides a 'user' object with studentId

    React.useEffect(() => {
        const fetchRequests = async () => {
            if (!user) return;
            try {
                // For studentId, we might need to map user.id to studentId or use rollNo
                const studentId = user.details?.rollNo || user.id.toString();
                const data = await transcriptAPI.getRequests(studentId);
                setRequests(data);
            } catch (error) {
                console.error('Failed to fetch requests:', error);
            }
        };
        fetchRequests();
    }, [user]);

    const getPrice = () => 50;

    const calculateTotal = () => 50;

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        await processPayment();
    };

    const loadRazorpay = () => {
        return new Promise((resolve) => {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });
    };

    const processPayment = async () => {
        setIsLoading(true);
        try {
            // 1. Create Request In Backend first (Pending Payment)
            const requestData = {
                studentId: user.details?.rollNo || user.id.toString(),
                requestType: details.type,
                status: 'PENDING',
                paymentStatus: 'PENDING',
                amount: 50.0,
                remarks: 'Digital Delivery'
            };
            const requestResponse = await transcriptAPI.requestTranscript(requestData);
            setCurrentRequestId(requestResponse.requestId);

            // 2. Load Razorpay SDK
            const sdkLoaded = await loadRazorpay();
            if (!sdkLoaded) {
                showToast('Razorpay SDK failed to load. Please check your internet connection.', 'error');
                return;
            }

            // 3. Create order on Razorpay via our backend
            const orderData = await transcriptAPI.createPaymentOrder(requestResponse.requestId);

            // 4. Configure Razorpay options
            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID,
                amount: 50 * 100, // in paise
                currency: "INR",
                name: "ScholarVault",
                description: `Payment for ${details.type}`,
                image: "/logo.png",
                order_id: orderData.orderId,
                handler: async function (response) {
                    // Log the success and update backend
                    try {
                        await transcriptAPI.updatePayment(requestResponse.requestId, 'PAID');
                        await transcriptAPI.updateStatus(requestResponse.requestId, 'PROCESSING');

                        // Refetch requests to show updated status
                        const studentId = user.details?.rollNo || user.id.toString();
                        const updatedRequests = await transcriptAPI.getRequests(studentId);
                        setRequests(updatedRequests);

                        setStep(3);
                    } catch (err) {
                        console.error("Failed to update payment status", err);
                        showToast("Payment successful but failed to update record. Please contact support.", "error");
                    }
                },
                prefill: {
                    name: user.name,
                    email: user.email,
                    contact: user.details?.phone || ""
                },
                theme: {
                    color: "#0F172A"
                }
            };

            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', function (response) {
                showToast("Payment Failed: " + response.error.description, "error");
            });
            rzp.open();

        } catch (error) {
            console.error('Payment/Request failed:', error);
            showToast('Failed to initiate payment. Please try again.', 'error');
        } finally {
            setIsLoading(false);
        }
    };



    const resumePayment = async (req) => {
        setDetails({
            type: req.requestType || req.type,
            delivery: 'digital',
            address: ''
        });
        setCopies(1);
        setCurrentRequestId(req.requestId || req.id);
        await processPayment();
    };

    const handleDownload = async (req) => {
        try {
            if ((req.requestType || req.type) === 'Official Transcript') {
                const report = await reportAPI.generateTranscript(user.details?.rollNo || user.id.toString());
                await reportAPI.downloadReport(report.id, `Transcript_${req.requestId || req.id}.pdf`);
            } else {
                showToast('Document generation for this type is coming soon.', 'info');
            }
        } catch (error) {
            console.error('Download failed:', error);
            showToast('Failed to download document.', 'error');
        }
    };

    const handleDownloadReceipt = async () => {
        try {
            setIsLoading(true);
            const receiptData = {
                studentId: user.details?.rollNo || user.id.toString(),
                studentName: user.name,
                requestId: currentRequestId || 'TRANSCR-REQ',
                requestType: details.type,
                amount: '50.00',
                paymentStatus: 'PAID',
                transactionId: 'TXN_' + Math.random().toString(36).substr(2, 9).toUpperCase(),
                date: new Date().toLocaleDateString()
            };

            const report = await reportAPI.generateReceipt(receiptData);
            await reportAPI.downloadReport(report.id, `Receipt_${receiptData.requestId}.pdf`);
        } catch (error) {
            console.error('Receipt download failed:', error);
            showToast('Failed to download receipt.', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-8 max-w-6xl mx-auto">
            <header>
                <h1 className="text-3xl font-bold text-slate-900">Request Transcript</h1>
                <p className="text-slate-500 mt-1">Order official academic documents with secure checkout.</p>
            </header>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Main Process Section */}
                <div className="lg:col-span-2 space-y-6">

                    {/* Progress Indicator */}
                    <div className="flex items-center justify-between px-4 py-4 bg-white rounded-xl border border-slate-100 shadow-sm relative overflow-hidden">
                        <div className={`absolute bottom-0 left-0 h-1 bg-primary-500 transition-all duration-500 ease-out`} style={{ width: step === 1 ? '50%' : '100%' }}></div>
                        <div className={`flex items-center gap-2 ${step >= 1 ? 'text-primary-600 font-semibold' : 'text-slate-400'}`}>
                            <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-sm">1</div>
                            <span>Request Details</span>
                        </div>
                        <div className="w-12 h-px bg-slate-200"></div>
                        <div className={`flex items-center gap-2 ${step >= 3 ? 'text-green-600 font-semibold' : 'text-slate-400'}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${step >= 3 ? 'bg-green-100' : 'bg-slate-100'}`}>2</div>
                            <span>Complete</span>
                        </div>
                    </div>

                    <Card className="p-6 md:p-8">
                        {step === 1 && (
                            <form onSubmit={handleFormSubmit} className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                                <div className="space-y-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-semibold text-slate-900">Select Document</label>
                                        <select
                                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 bg-slate-50 transition-all text-lg"
                                            value={details.type}
                                            onChange={(e) => setDetails({ ...details, type: e.target.value })}
                                        >
                                            <option>Official Transcript</option>
                                            <option>Provisional Certificate</option>
                                            <option>Bonafide Certificate</option>
                                            <option>Migration Certificate</option>
                                            <option>Character Certificate</option>
                                        </select>
                                    </div>

                                    <div className="p-4 bg-primary-50/50 rounded-xl border border-primary-100 flex gap-4 items-center">
                                        <div className="p-3 bg-white rounded-lg text-primary-600 shadow-sm">
                                            <FileText size={24} />
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-900">Digital Delivery</p>
                                            <p className="text-xs text-slate-500">Fast and secure delivery to your registered email.</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-6">
                                    <Button type="submit" size="lg" className="w-full py-4 text-lg group shadow-xl shadow-primary-500/20" disabled={isLoading}>
                                        {isLoading ? 'Connecting to Razorpay...' : 'Proceed to Checkout'}
                                    </Button>
                                    <div className="flex items-center justify-center gap-2 mt-4 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                                        <ShieldCheck size={12} /> Securely processed by Razorpay
                                    </div>
                                </div>
                            </form>
                        )}

                        {step === 3 && (
                            <div className="text-center py-12 animate-in fade-in zoom-in duration-300">
                                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-100">
                                    <CheckCircle2 size={40} />
                                </div>
                                <h2 className="text-3xl font-bold text-slate-900 mb-2">Order Confirmed!</h2>
                                <p className="text-slate-500 max-w-md mx-auto mb-8">
                                    Your request for <strong>{details.type}</strong> has been successfully placed. You will receive an email confirmation shortly.
                                </p>
                                <div className="flex justify-center gap-4">
                                    <Button onClick={() => setStep(1)} variant="secondary">
                                        Request Another
                                    </Button>
                                    <Button onClick={handleDownloadReceipt} disabled={isLoading}>
                                        {isLoading ? 'Generating...' : 'Download Receipt'}
                                    </Button>
                                </div>
                            </div>
                        )}
                    </Card>
                </div>

                {/* Summary Side Panel */}
                <div className="space-y-6">
                    {/* Order Summary */}
                    <Card className="p-6 bg-slate-50 border-slate-200">
                        <h3 className="font-bold text-lg text-slate-900 mb-4">Order Summary</h3>
                        <div className="space-y-3 pb-4 border-b border-slate-200 text-sm">
                            <div className="flex justify-between text-slate-600">
                                <span>Request Fee</span>
                                <span>₹50.00</span>
                            </div>
                            <div className="flex justify-between text-slate-600">
                                <span>Processing Fee</span>
                                <span className="text-green-600 font-medium">Free</span>
                            </div>
                        </div>
                        <div className="flex justify-between items-center pt-2">
                            <span className="font-bold text-slate-900">Total</span>
                            <span className="font-bold text-2xl text-primary-600">₹50.00</span>
                        </div>

                        <div className="mt-6 p-3 bg-blue-50/50 rounded-lg text-xs text-blue-700 flex gap-2">
                            <ShieldCheck size={16} className="shrink-0" />
                            Secure SSL Encrypted Payment
                        </div>
                    </Card>

                    {/* Recent Requests */}
                    <Card className="p-6">
                        <h3 className="font-bold text-lg text-slate-900 mb-4 flex items-center gap-2">
                            <Clock size={18} className="text-slate-400" /> Recent History
                        </h3>
                        <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                            {requests.map((req) => (
                                <div key={req.requestId || req.id} className="p-3 bg-white rounded-xl border border-slate-100 shadow-sm space-y-3">
                                    <div className="flex justify-between items-start">
                                        <span className="font-mono text-[10px] text-slate-400 tracking-wide">{req.requestId || req.id}</span>
                                        <StatusBadge status={req.status} />
                                    </div>
                                    <div>
                                        <p className="font-medium text-slate-900 text-sm truncate">{req.requestType || req.type}</p>
                                        <p className="text-[10px] text-slate-500 mt-0.5">Digital Delivery</p>
                                    </div>
                                    <div className="flex justify-between items-end border-t border-slate-50 pt-3">
                                        <div className="text-xs">
                                            <p className="text-slate-400 text-[10px]">Amount</p>
                                            <p className="font-bold text-slate-900">₹{req.amount}</p>
                                        </div>
                                        <div className="flex gap-2">
                                            {(req.paymentStatus === 'PENDING' || req.status === 'Payment Pending') && (
                                                <>
                                                    <button
                                                        onClick={() => resumePayment(req)}
                                                        className="px-3 py-1.5 rounded-lg bg-primary-600 text-white hover:bg-primary-700 text-[10px] font-semibold transition-colors shadow-sm shadow-primary-200"
                                                    >
                                                        Resume Payment
                                                    </button>
                                                </>
                                            )}
                                            {(req.status === 'Completed' || req.status === 'APPROVED') && (
                                                <button
                                                    onClick={() => handleDownload(req)}
                                                    className="px-3 py-1.5 rounded-lg bg-green-600 text-white hover:bg-green-700 text-[10px] font-semibold transition-colors shadow-sm shadow-green-200 flex items-center gap-1"
                                                >
                                                    <FileText size={12} /> Download
                                                </button>
                                            )}

                                        </div>
                                    </div>
                                    {req.status === 'Cancelled' && req.remarks && (
                                        <div className="bg-slate-50 p-2 rounded-lg text-[10px] text-slate-500 border-l-2 border-slate-200 italic">
                                            "{req.remarks}"
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>
            </div>


        </div>
    );
};

export default StudentTranscript;
