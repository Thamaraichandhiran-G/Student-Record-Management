import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { Button } from './index';
import Modal from './Modal';

const RejectionModal = ({ isOpen, onClose, onSubmit, documentTitle }) => {
    const [feedback, setFeedback] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = () => {
        if (!feedback.trim()) {
            setError('Please provide a reason for rejection');
            return;
        }
        onSubmit(feedback);
        setFeedback('');
        setError('');
        onClose();
    };

    const handleClose = () => {
        setFeedback('');
        setError('');
        onClose();
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            title={
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-red-100 rounded-lg text-red-600">
                        <AlertCircle size={20} />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-900">Document Rejection</h3>
                        <p className="text-xs text-slate-600 font-normal">Provide feedback for correction</p>
                    </div>
                </div>
            }
            footer={
                <>
                    <Button
                        variant="ghost"
                        onClick={handleClose}
                        className="text-slate-600"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        className="bg-red-600 hover:bg-red-700 text-white"
                    >
                        Submit Rejection
                    </Button>
                </>
            }
            className="max-w-md"
        >
            {documentTitle && (
                <div className="mb-4 p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <p className="text-xs font-semibold text-slate-500 mb-1">Document</p>
                    <p className="text-sm font-medium text-slate-900">{documentTitle}</p>
                </div>
            )}

            <label className="block mb-2">
                <span className="text-sm font-semibold text-slate-700">
                    Reason for Rejection <span className="text-red-500">*</span>
                </span>
            </label>
            <textarea
                value={feedback}
                onChange={(e) => {
                    setFeedback(e.target.value);
                    setError('');
                }}
                placeholder="Explain what needs to be corrected..."
                className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                rows={5}
            />
            {error && (
                <p className="mt-2 text-xs text-red-600 flex items-center gap-1">
                    <AlertCircle size={14} />
                    {error}
                </p>
            )}
        </Modal>
    );
};

export default RejectionModal;
