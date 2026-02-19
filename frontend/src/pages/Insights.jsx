import React, { useState, useRef, useEffect } from 'react';
import SpotlightCard from '../components/SpotlightCard';
import ChatInterface from '../components/ChatInterface';
import FileUploader from '../components/FileUploader';
import EmptyState from '../components/EmptyState';
import { hasCompanyContext } from '../components/ContextHub';
import { useAuth } from '../context/AuthContext';
import { LineChart, FileText, X, Trash2, Plus } from 'lucide-react';

const Insights = () => {
    const [selectedInsight, setSelectedInsight] = useState(null);
    const [files, setFiles] = useState([]);
    const [isUploading, setIsUploading] = useState(false);
    const sidebarRef = useRef(null);
    const { user } = useAuth();
    const isDemo = user?.email === 'demo@marketmind.ai';
    const showData = hasCompanyContext() || isDemo;

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (selectedInsight && sidebarRef.current && !sidebarRef.current.contains(e.target)) {
                setSelectedInsight(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [selectedInsight]);

    if (!showData) {
        return (
            <div className="space-y-8">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Business Insights</h1>
                    <p className="text-textSecondary">Strategic advice based on your internal performance data.</p>
                </div>
                <EmptyState
                    icon={LineChart}
                    title="No insights yet"
                    description="Set up your company profile, then upload reports and data for AI-powered strategic analysis."
                    accentColor="purple"
                />
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2">
                        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                            <LineChart size={18} className="text-purple-400" />
                            Strategy Consultant
                        </h2>
                        <ChatInterface
                            context="insights"
                            initialMessage={"Upload your business reports and I'll analyze them for strategic insights."}
                        />
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold text-white mb-4">Upload Reports</h2>
                        <FileUploader
                            onUploadComplete={(newFiles) => setFiles([...files, ...newFiles])}
                            multiple={true}
                            formFieldName="files"
                            label="Upload Business Reports"
                        />
                    </div>
                </div>
            </div>
        );
    }

    const handleUploadComplete = (newFiles) => {
        setFiles(prev => [...prev, ...newFiles]);
        setIsUploading(false);
    };

    const removeFile = (filename) => {
        setFiles(prev => prev.filter(f => f.filename !== filename));
    };

    // Default to empty list - we only show real insights from files
    const insightsData = [];

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white mb-2">Business Insights</h1>
                <p className="text-textSecondary">Strategic advice based on your internal performance data.</p>
            </div>

            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <SpotlightCard className="rounded-3xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl p-6">
                    <div className="text-sm text-textSecondary mb-2">Documents Analyzed</div>
                    <div className="text-2xl font-bold text-white">{files.length}</div>
                </SpotlightCard>
                <SpotlightCard className="rounded-3xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl p-6">
                    <div className="text-sm text-textSecondary mb-2">Growth Metric</div>
                    <div className="text-2xl font-bold text-textSecondary">
                        {files.length > 0 ? "Calculating..." : "Upload Data"}
                    </div>
                </SpotlightCard>
                <div className="h-full">
                    {files.length === 0 || isUploading ? (
                        <div className="relative h-full">
                            <FileUploader
                                onUploadComplete={handleUploadComplete}
                                multiple={true}
                                formFieldName="files"
                                label="Upload Business Reports"
                            />
                            {files.length > 0 && (
                                <button
                                    onClick={() => setIsUploading(false)}
                                    className="absolute top-6 right-6 p-2 rounded-full bg-black/50 text-white/50 hover:text-white hover:bg-black/80 transition-all z-10"
                                >
                                    <X size={16} />
                                </button>
                            )}
                        </div>
                    ) : (
                        <SpotlightCard className="h-full rounded-3xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl p-6 flex flex-col group relative overflow-hidden">
                            <div className="flex justify-between items-center mb-4">
                                <div className="text-sm text-textSecondary">Active Data Sources</div>
                                <div className="text-xs text-green-400 font-medium">{files.length} active</div>
                            </div>

                            <div className="flex-1 overflow-y-auto pr-2 space-y-3 max-h-[120px] custom-scrollbar">
                                {files.map((file, index) => (
                                    <div key={index} className="flex items-center gap-3 p-2 rounded-xl bg-white/5 border border-white/5 group/item">
                                        <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
                                            <FileText size={16} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-sm font-medium text-white truncate" title={file.filename}>{file.filename}</div>
                                            <div className="text-[10px] text-textSecondary">{file.page_count || '?'} pages</div>
                                        </div>
                                        <button
                                            onClick={() => removeFile(file.filename)}
                                            className="p-1.5 rounded-lg text-textSecondary hover:text-red-400 hover:bg-red-500/10 transition-colors opacity-0 group-hover/item:opacity-100"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                ))}
                            </div>

                            <button
                                onClick={() => setIsUploading(true)}
                                className="w-full mt-4 py-2 rounded-xl bg-white/5 text-white text-xs font-medium border border-white/10 hover:bg-white/10 transition-all flex items-center justify-center gap-2"
                            >
                                <Plus size={14} />
                                Add Document
                            </button>
                        </SpotlightCard>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                        <LineChart size={18} className="text-purple-400" />
                        Strategy Consultant
                    </h2>
                    <ChatInterface
                        context="insights"
                        fileContext={files.length > 0 ? files.map(f => f.filename).join(', ') : null}
                        initialMessage={
                            files.length > 0
                                ? `I've analyzed ${files.length} document${files.length > 1 ? 's' : ''}. Ask me about the data inside.`
                                : "Upload your business reports and I'll analyze them for strategic insights."
                        }
                    />
                </div>

                <div ref={sidebarRef} className="space-y-6 relative">
                    <h2 className="text-lg font-semibold text-white mb-4">Key Insights</h2>

                    {insightsData.length === 0 ? (
                        <div className="p-8 rounded-3xl border border-white/5 bg-white/5 flex flex-col items-center justify-center text-center h-64">
                            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-4">
                                <LineChart className="text-white/20" size={24} />
                            </div>
                            <p className="text-white font-medium mb-1">No insights generated yet</p>
                            <p className="text-textSecondary text-sm max-w-[200px]">
                                Upload your business data to generate AI-driven strategic insights.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {insightsData.map((insight) => (
                                <div key={insight.id} className="relative">
                                    {/* The Floating Summary Card (Visible only when selected) */}
                                    {selectedInsight?.id === insight.id && (
                                        <div className="absolute right-[105%] top-0 w-[400px] z-50 animate-in fade-in zoom-in-95 duration-300 origin-right">
                                            <SpotlightCard className="rounded-3xl bg-[#0a0a0a]/90 border border-white/10 backdrop-blur-2xl p-6 shadow-2xl shadow-black/50">
                                                <div className="flex items-center gap-2 mb-3 text-purple-400">
                                                    <FileText size={18} />
                                                    <span className="text-xs font-bold uppercase tracking-wider">Insight Detail</span>
                                                </div>
                                                <h3 className="text-xl font-bold text-white mb-3">{insight.title}</h3>
                                                <p className="text-textSecondary text-sm leading-relaxed mb-4">
                                                    {insight.summary}
                                                </p>
                                                <div className="flex items-center gap-3 text-[10px] text-textSecondary border-t border-white/5 pt-3">
                                                    <span>Source: {insight.source}</span>
                                                    <span>•</span>
                                                    <span className="text-green-400">98% Confidence</span>
                                                </div>
                                                {/* Little arrow pointer */}
                                                <div className="absolute top-8 -right-2 w-4 h-4 bg-[#0a0a0a]/90 border-t border-r border-white/10 rotate-45 transform"></div>
                                            </SpotlightCard>
                                        </div>
                                    )}

                                    <button
                                        onClick={() => setSelectedInsight(selectedInsight?.id === insight.id ? null : insight)}
                                        className={`w-full text-left p-4 rounded-2xl border transition-all duration-300 group relative z-10
                                            ${selectedInsight?.id === insight.id
                                                ? 'bg-purple-500/10 border-purple-500/50 shadow-[0_0_20px_rgba(168,85,247,0.15)]'
                                                : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                                    >
                                        <div className={`font-medium mb-1 leading-snug transition-colors ${selectedInsight?.id === insight.id ? 'text-purple-300' : 'text-white group-hover:text-purple-200'}`}>
                                            {insight.title}
                                        </div>
                                        <div className="text-xs text-textSecondary mt-2">Source: {insight.source}</div>
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Insights;
