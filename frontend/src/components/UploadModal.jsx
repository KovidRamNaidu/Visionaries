import React from 'react';
import { X } from 'lucide-react';
import FileUploader from './FileUploader';

const UploadModal = ({ isOpen, onClose, onUpload, title, type, endpoint, formFieldName }) => {
    if (!isOpen) return null;

    const handleUploadComplete = (data) => {
        // Mock delay for "analysis"
        setTimeout(() => {
            onUpload(type, data); // Pass type and full data back
            onClose();
        }, 1500);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
            <div className="bg-[#1c1c1e] border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl relative overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-white/5 bg-white/5">
                    <h3 className="text-xl font-semibold text-white">{title || 'Upload Data'}</h3>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6">
                    <FileUploader
                        onUploadComplete={handleUploadComplete}
                        label={`Upload ${type || 'data'} file (CSV, PDF)`}
                        endpoint={endpoint}
                        formFieldName={formFieldName}
                        acceptedFormats={['.csv', '.pdf', '.json', '.xlsx']}
                    />
                    <p className="mt-4 text-xs text-center text-gray-500">
                        We process your data securely. AI analysis starts automatically after upload.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default UploadModal;
