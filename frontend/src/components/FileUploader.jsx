
import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import SpotlightCard from './SpotlightCard';

const FileUploader = ({
    onUploadComplete,
    acceptedFormats = ['.pdf'],
    endpoint = 'http://localhost:8000/upload/pdf',
    multiple = false,
    label = 'Upload Business Report',
    formFieldName = 'file'
}) => {
    const [isDragging, setIsDragging] = useState(false);
    const [status, setStatus] = useState('idle'); // idle, uploading, success, error
    const [message, setMessage] = useState('');
    const [files, setFiles] = useState([]);
    const fileInputRef = useRef(null);

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => setIsDragging(false);

    const validateFiles = (fileList) => {
        const validFiles = [];
        for (let i = 0; i < fileList.length; i++) {
            const file = fileList[i];
            const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
            if (acceptedFormats.includes(fileExtension)) {
                validFiles.push(file);
            }
        }
        return validFiles;
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);

        // Guard: prevent double-submit while uploading
        if (status === 'uploading') return;

        const droppedFiles = validateFiles(e.dataTransfer.files);

        if (droppedFiles.length > 0) {
            if (!multiple && droppedFiles.length > 1) {
                setStatus('error');
                setMessage('Only single file upload is allowed.');
                return;
            }
            uploadFiles(droppedFiles);
        } else {
            setStatus('error');
            setMessage(`Please upload valid files (${acceptedFormats.join(', ')}).`);
        }
    };

    const handleFileSelect = (e) => {
        // Guard: prevent double-submit while uploading
        if (status === 'uploading') return;

        const selectedFiles = validateFiles(e.target.files);
        if (selectedFiles.length > 0) {
            uploadFiles(selectedFiles);
        }
    };

    const uploadFiles = async (fileList) => {
        setFiles(fileList);
        setStatus('uploading');
        setMessage(fileList.length > 1 ? `Uploading ${fileList.length} files...` : 'Uploading and analyzing...');

        const formData = new FormData();

        if (multiple) {
            fileList.forEach(file => {
                formData.append(formFieldName, file);
            });
        } else {
            formData.append(formFieldName, fileList[0]);
        }

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();

            if (response.ok) {
                setStatus('success');
                setMessage(Array.isArray(data) ? `Uploaded ${data.length} files successfully.` : data.message || 'Upload successful.');
                if (onUploadComplete) onUploadComplete(data);
            } else {
                const errorDetail = data && data.detail ? data.detail : 'Upload failed';
                throw new Error(typeof errorDetail === 'object' ? JSON.stringify(errorDetail) : errorDetail);
            }
        } catch (error) {
            console.error('Upload error details:', error);
            setStatus('error');
            const errorMsg = error.message === '[object Object]' ? 'Server error' : error.message;
            setMessage(errorMsg || 'Upload failed');
        }
    };

    return (
        <SpotlightCard className={`rounded-3xl border transition-all duration-300 ${isDragging ? 'border-blue-500 bg-blue-500/10' : 'border-white/10 bg-[#1c1c1e]/40'} backdrop-blur-xl h-full`}>
            <div
                className="p-8 flex flex-col items-center justify-center text-center cursor-pointer min-h-[200px] h-full"
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    accept={acceptedFormats.join(',')}
                    multiple={multiple}
                    className="hidden"
                />

                {status === 'idle' && (
                    <>
                        <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 text-textSecondary group-hover:scale-110 transition-transform">
                            <UploadCloud size={32} />
                        </div>
                        <h3 className="text-lg font-medium text-white mb-1">{label}</h3>
                        <p className="text-sm text-textSecondary max-w-xs">
                            Drag & drop {multiple ? 'files' : 'a file'} here, or click to browse.
                        </p>
                    </>
                )}

                {status === 'uploading' && (
                    <>
                        <Loader2 size={48} className="text-blue-400 animate-spin mb-4" />
                        <p className="text-white font-medium">Processing...</p>
                        <p className="text-xs text-textSecondary mt-2">{files[0]?.name} {files.length > 1 ? `+${files.length - 1} more` : ''}</p>
                    </>
                )}

                {status === 'success' && (
                    <>
                        <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mb-4 text-green-400">
                            <CheckCircle size={32} />
                        </div>
                        <h3 className="text-lg font-medium text-white mb-1">Complete</h3>
                        <p className="text-sm text-textSecondary">{message}</p>
                        <button
                            className="mt-4 text-xs text-textSecondary underline hover:text-white"
                            onClick={(e) => { e.stopPropagation(); setStatus('idle'); setFiles([]); }}
                        >
                            Upload more
                        </button>
                    </>
                )}

                {status === 'error' && (
                    <>
                        <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-4 text-red-400">
                            <XCircle size={32} />
                        </div>
                        <h3 className="text-lg font-medium text-white mb-1">Failed</h3>
                        <p className="text-sm text-textSecondary mb-4">{message}</p>
                        <button
                            className="px-4 py-2 rounded-full bg-white/10 text-white text-sm hover:bg-white/20"
                            onClick={(e) => { e.stopPropagation(); setStatus('idle'); setFiles([]); }}
                        >
                            Try Again
                        </button>
                    </>
                )}
            </div>
        </SpotlightCard>
    );
};

export default FileUploader;
