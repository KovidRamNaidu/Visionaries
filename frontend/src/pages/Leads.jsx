import React, { useState, useRef, useEffect } from 'react';
import SpotlightCard from '../components/SpotlightCard';
import ChatInterface from '../components/ChatInterface';
import FileUploader from '../components/FileUploader';
import DetailedListModal from '../components/DetailedListModal';
import EmptyState from '../components/EmptyState';
import { hasCompanyContext } from '../components/ContextHub';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import UploadModal from '../components/UploadModal';
import { Users, UploadCloud, FileText, Trash2, RotateCcw } from 'lucide-react';

const Leads = () => {
    const [selectedLead, setSelectedLead] = useState(null);
    const [leadsFile, setLeadsFile] = useState(null);
    const [showAllLeads, setShowAllLeads] = useState(false);
    const [showHotLeads, setShowHotLeads] = useState(false);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const sidebarRef = useRef(null);
    const { user } = useAuth();
    const {
        leads: hasLeadsData,
        leadsData: structuredData,
        uploadData: globalUploadData,
        clearData
    } = useData();
    const [uploadedContext, setUploadedContext] = useState(null);

    const handleDataUpload = (type, data) => {
        const result = data && Array.isArray(data) ? data[0] : null;
        if (result) {
            if (result.text_content) {
                setUploadedContext(`File: ${result.filename}\nData:\n${result.text_content}`);
            }
            if (result.structured_data && Object.keys(result.structured_data).length > 0) {
                globalUploadData(type, result.structured_data);
            } else {
                globalUploadData(type);
            }
        }
    };

    // Show data if demo user OR if data has been uploaded
    const isDemo = user?.email === 'demo@marketmind.ai';
    const showData = isDemo || hasLeadsData;

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (selectedLead && sidebarRef.current && !sidebarRef.current.contains(e.target)) {
                setSelectedLead(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [selectedLead]);

    if (!showData) {
        return (
            <div className="space-y-8 animate-fadeIn">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Lead Scoring</h1>
                    <p className="text-textSecondary">Rank and qualify your potential customers using AI analysis.</p>
                </div>
                <EmptyState
                    icon={Users}
                    title="No leads scored yet"
                    description="Upload your leads data (CSV) to identify high-value prospects and get AI-driven scoring."
                    accentColor="green"
                    actionLabel="Upload Leads"
                    onAction={() => setIsUploadModalOpen(true)}
                />

                {/* Preview of what's possible */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 opacity-50 pointer-events-none blur-sm select-none">
                    <div className="lg:col-span-2">
                        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                            <Users size={18} className="text-green-400" />
                            Scoring Assistant
                        </h2>
                        <div className="h-64 bg-white/5 rounded-xl border border-white/10"></div>
                    </div>
                </div>

                <UploadModal
                    isOpen={isUploadModalOpen}
                    onClose={() => setIsUploadModalOpen(false)}
                    type="leads"
                    endpoint="http://localhost:8000/upload/pdf?type=leads"
                    formFieldName="files"
                    onUpload={handleDataUpload}
                />
            </div>
        );
    }

    const allLeadsData = structuredData?.leads || [
        { id: 1, name: 'Acme Inc.', score: 98, status: 'Hot', industry: 'SaaS', intent: 'High' },
        { id: 2, name: 'Globex Corp', score: 94, status: 'Hot', industry: 'Enterprise', intent: 'High' },
        { id: 3, name: 'Soylent Corp', score: 89, status: 'Warm', industry: 'FMCG', intent: 'Medium' },
        { id: 4, name: 'Initech', score: 85, status: 'Warm', industry: 'Services', intent: 'Medium' },
        { id: 5, name: 'Hooli', score: 82, status: 'Warm', industry: 'Tech', intent: 'Medium' },
        { id: 6, name: 'Pied Piper', score: 78, status: 'Cold', industry: 'Infra', intent: 'Low' },
        { id: 7, name: 'Stark Industries', score: 96, status: 'Hot', industry: 'Defense', intent: 'High' },
        { id: 8, name: 'Wayne Enterprises', score: 91, status: 'Hot', industry: 'Finance', intent: 'High' },
        { id: 9, name: 'Umbrella Corp', score: 73, status: 'Cold', industry: 'BioTech', intent: 'Low' },
        { id: 10, name: 'Cyberdyne Systems', score: 88, status: 'Warm', industry: 'Robotics', intent: 'Medium' },
    ];

    const leadsData = structuredData?.leads?.slice(0, 3) || [
        { id: 1, name: 'Acme Inc.', score: 98, summary: 'Perfect ICP match. Series B funded ($20M). Just hired a VP of Marketing. High intent: Visited pricing page 4 times this week.', industry: 'SaaS', intent: 'High' },
        { id: 2, name: 'Globex Corp', score: 94, summary: 'Strong fit. Legacy infrastructure resizing. CEO actively posting about digital transformation. intent: Downloaded "Enterprise Security" whitepaper.', industry: 'Enterprise', intent: 'High' },
        { id: 3, name: 'Soylent Corp', score: 89, summary: 'Good fit, but varying budget signals. Recent layoffs reported, but expanding R&D department. Recommended approach: Value-based pricing discussion.', industry: 'FMCG', intent: 'Medium' }
    ];

    const stats = structuredData?.stats || {
        total_leads: allLeadsData.length,
        average_score: Math.round(allLeadsData.reduce((acc, l) => acc + l.score, 0) / allLeadsData.length),
        hot_leads_count: allLeadsData.filter(l => l.score > 90 || l.status === 'Hot').length
    };

    return (
        <div className="space-y-8 animate-fadeIn">
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Lead Scoring</h1>
                    <p className="text-textSecondary">Rank and qualify your potential customers using AI analysis.</p>
                </div>
                {structuredData && (
                    <button
                        onClick={() => clearData()}
                        className="text-xs flex items-center gap-2 text-textSecondary hover:text-white transition-colors bg-white/5 px-4 py-2 rounded-full border border-white/5"
                    >
                        <RotateCcw size={14} />
                        Reset View
                    </button>
                )}
            </div>

            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <SpotlightCard
                    className="rounded-3xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl p-6 cursor-pointer hover:bg-white/5 transition-colors"
                    onClick={() => setShowAllLeads(true)}
                >
                    <div className="text-sm text-textSecondary mb-2">Leads Processed</div>
                    <div className="text-2xl font-bold text-white">{stats.total_leads}</div>
                </SpotlightCard>
                <SpotlightCard
                    className="rounded-3xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl p-6 cursor-pointer hover:bg-white/5 transition-colors"
                    onClick={() => setShowHotLeads(true)}
                >
                    <div className="text-sm text-textSecondary mb-2">Hot Leads</div>
                    <div className="text-2xl font-bold text-orange-400">{stats.hot_leads_count}</div>
                </SpotlightCard>
                <SpotlightCard
                    className="rounded-3xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl p-6"
                >
                    <div className="text-sm text-textSecondary mb-2">Average Score</div>
                    <div className="text-2xl font-bold text-green-400">{stats.average_score}%</div>
                </SpotlightCard>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                        <Users size={18} className="text-green-400" />
                        Scoring Assistant
                    </h2>
                    <ChatInterface
                        context="leads"
                        fileContext={uploadedContext}
                        initialMessage={structuredData
                            ? "I've scored the leads from your document. I can help you understand the criteria or prioritize specific industry segments."
                            : "Upload your leads data, or ask me to analyze a specific company's fit."
                        }
                    />
                </div>

                <div ref={sidebarRef} className="space-y-6 relative">
                    <h2 className="text-lg font-semibold text-white mb-4">Top Leads</h2>
                    <div className="space-y-4">
                        {leadsData.map((lead) => (
                            <div key={lead.id} className="relative">
                                {/* Floating Summary */}
                                {selectedLead?.id === lead.id && (
                                    <div className="absolute right-[105%] top-0 w-[400px] z-50 animate-in fade-in zoom-in-95 duration-300 origin-right">
                                        <SpotlightCard className="rounded-3xl bg-[#0a0a0a]/90 border border-white/10 backdrop-blur-2xl p-6 shadow-2xl shadow-black/50">
                                            <div className="flex items-center gap-2 mb-3 text-green-400">
                                                <Users size={18} />
                                                <span className="text-xs font-bold uppercase tracking-wider">Lead Profile</span>
                                            </div>
                                            <div className="flex justify-between items-center mb-3">
                                                <h3 className="text-xl font-bold text-white">{lead.name}</h3>
                                                <span className="flex items-center justify-center bg-green-500/20 text-green-400 text-xs font-bold px-2 py-1 rounded">Score: {lead.score}</span>
                                            </div>
                                            <p className="text-textSecondary text-sm leading-relaxed mb-4">
                                                {lead.summary}
                                            </p>
                                            <div className="flex items-center gap-3 text-[10px] text-textSecondary border-t border-white/5 pt-3">
                                                <span>{lead.industry}</span>
                                                <span>•</span>
                                                <span className={lead.intent === 'High' ? 'text-orange-400' : 'text-blue-400'}>{lead.intent} Intent</span>
                                            </div>
                                            <div className="absolute top-8 -right-2 w-4 h-4 bg-[#0a0a0a]/90 border-t border-r border-white/10 rotate-45 transform"></div>
                                        </SpotlightCard>
                                    </div>
                                )}

                                <button
                                    onClick={() => setSelectedLead(selectedLead?.id === lead.id ? null : lead)}
                                    className={`w-full text-left p-4 rounded-2xl border transition-all duration-300 group flex justify-between items-center
                                        ${selectedLead?.id === lead.id
                                            ? 'bg-green-500/10 border-green-500/50 shadow-[0_0_20px_rgba(34,197,94,0.15)]'
                                            : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                                >
                                    <div>
                                        <div className={`font-medium mb-1 ${selectedLead?.id === lead.id ? 'text-green-300' : 'text-white'}`}>{lead.name}</div>
                                        <div className="text-xs text-textSecondary">{lead.industry} • {lead.intent} Intent</div>
                                    </div>
                                    <div className={`text-sm font-bold ${selectedLead?.id === lead.id ? 'text-green-300' : 'text-green-400'}`}>{lead.score}%</div>
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            <DetailedListModal
                isOpen={showAllLeads}
                onClose={() => setShowAllLeads(false)}
                title="All Leads"
                items={allLeadsData}
                accentColor="green"
                renderItem={(item) => (
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="font-medium text-white">{item.name}</div>
                            <div className="text-xs text-textSecondary mt-1">Score: {item.score}</div>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full ${item.status === 'Hot' ? 'bg-red-500/10 text-red-400' :
                            item.status === 'Warm' ? 'bg-orange-500/10 text-orange-400' :
                                'bg-blue-500/10 text-blue-400'
                            }`}>{item.status}</span>
                    </div>
                )}
            />
            <DetailedListModal
                isOpen={showHotLeads}
                onClose={() => setShowHotLeads(false)}
                title="Hot Leads 🔥"
                items={allLeadsData.filter(l => l.status === 'Hot')}
                accentColor="orange"
                renderItem={(item) => (
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="font-medium text-white">{item.name}</div>
                            <div className="text-xs text-textSecondary mt-1">Score: {item.score}</div>
                        </div>
                        <span className="text-xs px-2 py-1 rounded-full bg-red-500/10 text-red-400">{item.status}</span>
                    </div>
                )}
            />

            <UploadModal
                isOpen={isUploadModalOpen}
                onClose={() => setIsUploadModalOpen(false)}
                type="leads"
                endpoint="http://localhost:8000/upload/pdf?type=leads"
                formFieldName="files"
                onUpload={handleDataUpload}
            />
        </div>
    );
};

export default Leads;
