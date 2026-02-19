import React, { useState, useRef, useEffect } from 'react';
import SpotlightCard from '../components/SpotlightCard';
import ChatInterface from '../components/ChatInterface';
import DetailedListModal from '../components/DetailedListModal';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { MessageSquareText, FileText, Plus, Sparkles, Loader2, Send, PenTool } from 'lucide-react';

const PitchGeneratorModal = ({ isOpen, onClose, onGenerate }) => {
    if (!isOpen) return null;
    const [formData, setFormData] = useState({ product: '', persona: '', tone: 'Professional' });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        await onGenerate(formData);
        setLoading(false);
        onClose();
    };

    const handleAutoGenerate = async () => {
        setLoading(true);
        await onGenerate(null, true);
        setLoading(false);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
            <div className="bg-[#1c1c1e] border border-white/10 rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white">✕</button>
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400">
                        <PenTool size={20} />
                    </div>
                    <h2 className="text-xl font-bold text-white">Draft Sales Pitch</h2>
                </div>

                <div className="mb-6">
                    <button
                        onClick={handleAutoGenerate}
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:opacity-90 text-white font-medium py-3 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20"
                    >
                        {loading ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
                        {loading ? 'Analyzing Data...' : 'Auto-Generate from Market Data'}
                    </button>
                    <div className="relative my-4 text-center">
                        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10"></div></div>
                        <span className="relative bg-[#1c1c1e] px-2 text-xs text-textSecondary uppercase">Or customize manually</span>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm text-textSecondary mb-1">Product / Service</label>
                        <input
                            type="text"
                            className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500/50"
                            placeholder="e.g. Enterprise CRM"
                            value={formData.product}
                            onChange={(e) => setFormData({ ...formData, product: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm text-textSecondary mb-1">Target Persona</label>
                        <input
                            type="text"
                            className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500/50"
                            placeholder="e.g. CTO / VP of Engineering"
                            value={formData.persona}
                            onChange={(e) => setFormData({ ...formData, persona: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm text-textSecondary mb-1">Tone</label>
                        <select
                            className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500/50 appearance-none"
                            value={formData.tone}
                            onChange={(e) => setFormData({ ...formData, tone: e.target.value })}
                        >
                            <option value="Professional">Professional</option>
                            <option value="Casual">Casual</option>
                            <option value="Urgent">Urgent / FOMO</option>
                            <option value="Friendly">Friendly</option>
                        </select>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white font-medium py-2 rounded-lg transition-colors flex items-center justify-center gap-2 mt-2"
                    >
                        Create Custom Draft
                    </button>
                </form>
            </div>
        </div>
    );
};

const Pitches = () => {
    const [selectedPitch, setSelectedPitch] = useState(null);
    const [showAllPitches, setShowAllPitches] = useState(false);
    const [isGeneratorOpen, setIsGeneratorOpen] = useState(false);
    const [pitchesList, setPitchesList] = useState([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const sidebarRef = useRef(null);
    const { user } = useAuth();
    const { pitches: hasPitchesData, uploadData } = useData();

    // Demo Data
    const demoPitches = [
        { id: 1, title: 'CEO of TechCorp', tone: 'Professional', summary: 'Cold outreach to John Doe (CEO). Highlighting our AI solution.', content: "Hi John,\n\nSaw TechCorp's recent growth..." },
        { id: 2, title: 'Marketing Head @ Startup', tone: 'Casual', summary: 'Follow-up email for Jane Smith.', content: "Hey Jane,\n\nLoved your post on LinkedIn..." },
        { id: 3, title: 'CTO of FinTech', tone: 'Technical', summary: 'Technical deep-dive pitch.', content: "Hello,\n\nRegarding API latency..." }
    ];

    useEffect(() => {
        if (hasPitchesData || user?.email === 'demo@marketmind.ai') {
            setPitchesList(demoPitches);
        }
    }, [hasPitchesData, user]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (selectedPitch && sidebarRef.current && !sidebarRef.current.contains(e.target)) {
                setSelectedPitch(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [selectedPitch]);

    const handleGenerate = async (formData, isAuto = false) => {
        setIsGenerating(true);
        try {
            const body = isAuto ? { auto_mode: true } : {
                product_name: formData.product,
                target_persona: formData.persona,
                tone: formData.tone,
                auto_mode: false,
                user_email: user?.email
            };
            if (isAuto) body.user_email = user?.email;

            const response = await fetch('http://localhost:8000/generate-pitches', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
            const data = await response.json();

            if (data.pitches) {
                const newPitches = data.pitches.map(p => ({
                    ...p,
                    id: Date.now() + Math.random(),
                }));
                setPitchesList([...newPitches, ...pitchesList]);
                setSelectedPitch(newPitches[0]);
                uploadData('pitches'); // Unlock view if not already
            }
        } catch (error) {
            console.error("Failed to generate pitches:", error);
        } finally {
            setIsGenerating(false);
        }
    };

    const handleChatGeneration = async (messages) => {
        setIsGenerating(true);
        try {
            // Format chat history into a context string
            const chatContext = messages
                .map(m => `${m.role === 'model' ? 'AI' : 'User'}: ${m.text}`)
                .join('\n');

            const response = await fetch('http://localhost:8000/generate-pitches', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    chat_context: chatContext,
                    user_email: user?.email
                })
            });

            const data = await response.json();
            if (data.pitches) {
                const newPitches = data.pitches.map(p => ({
                    ...p,
                    id: Date.now() + Math.random(),
                }));
                setPitchesList([...newPitches, ...pitchesList]);
                setSelectedPitch(newPitches[0]);
                uploadData('pitches');
            }
        } catch (error) {
            console.error("Failed to generate from chat:", error);
        } finally {
            setIsGenerating(false);
        }
    };

    if (!hasPitchesData && user?.email !== 'demo@marketmind.ai' && pitchesList.length === 0) {
        return (
            <div className="space-y-8 animate-fadeIn">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Sales Pitch Generator</h1>
                    <p className="text-textSecondary">Craft personalized outreach messages for high-value leads.</p>
                </div>
                <EmptyState
                    icon={MessageSquareText}
                    title="No pitches yet"
                    description="Generate personalized outreach messages aligned with your brand voice."
                    accentColor="purple"
                    actionLabel="Create Pitch"
                    onAction={() => setIsGeneratorOpen(true)}
                />

                {/* Blur Preview */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 opacity-40 blur-sm pointer-events-none select-none">
                    <div className="lg:col-span-2">
                        <div className="h-64 bg-white/5 rounded-xl border border-white/10"></div>
                    </div>
                </div>
                <PitchGeneratorModal
                    isOpen={isGeneratorOpen}
                    onClose={() => setIsGeneratorOpen(false)}
                    onGenerate={handleGenerate}
                />
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-fadeIn">
            {/* Header */}
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Sales Pitch Generator</h1>
                    <p className="text-textSecondary">Craft personalized outreach messages for high-value leads.</p>
                </div>
                <button
                    onClick={() => setIsGeneratorOpen(true)}
                    className="text-xs flex items-center gap-2 text-purple-400 hover:text-purple-300 transition-colors bg-purple-500/10 px-4 py-2 rounded-full border border-purple-500/20"
                >
                    <Plus size={14} />
                    New Pitch
                </button>
            </div>

            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <SpotlightCard className="rounded-3xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl p-6">
                    <div className="text-sm text-textSecondary mb-2">Pitches Generated</div>
                    <div className="text-2xl font-bold text-white">{pitchesList.length}</div>
                </SpotlightCard>
                <SpotlightCard className="rounded-3xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl p-6">
                    <div className="text-sm text-textSecondary mb-2">Avg. Response Rate</div>
                    <div className="text-2xl font-bold text-purple-400">18.2%</div>
                </SpotlightCard>
                <SpotlightCard className="rounded-3xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl p-6">
                    <div className="flex items-center gap-2 mb-2">
                        <FileText size={16} className="text-purple-400" />
                        <span className="text-sm text-textSecondary">Top Tone</span>
                    </div>
                    <div className="text-sm font-medium text-white">Professional</div>
                </SpotlightCard>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                        <MessageSquareText size={18} className="text-purple-400" />
                        Pitch Assistant
                    </h2>
                    <ChatInterface context="pitches" />
                </div>

                <div ref={sidebarRef} className="space-y-6 relative">
                    <h2 className="text-lg font-semibold text-white mb-4">Recent Drafts</h2>
                    <div className="space-y-4">
                        {isGenerating && (
                            <div className="p-4 rounded-2xl bg-white/5 border border-white/5 animate-pulse">
                                <div className="h-4 bg-white/10 rounded w-3/4 mb-2"></div>
                                <div className="h-3 bg-white/10 rounded w-1/2"></div>
                            </div>
                        )}
                        {pitchesList.map((pitch) => (
                            <div key={pitch.id} className="relative">
                                <button
                                    onClick={() => setSelectedPitch(pitch)}
                                    className={`w-full text-left p-4 rounded-2xl border transition-all duration-300 group
                                        ${selectedPitch?.id === pitch.id
                                            ? 'bg-purple-500/10 border-purple-500/50 shadow-[0_0_20px_rgba(168,85,247,0.15)]'
                                            : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                                >
                                    <div className={`font-medium mb-1 ${selectedPitch?.id === pitch.id ? 'text-purple-300' : 'text-white'}`}>
                                        {pitch.title}
                                    </div>
                                    <div className="text-xs text-textSecondary">Tone: {pitch.tone}</div>
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <PitchGeneratorModal
                isOpen={isGeneratorOpen}
                onClose={() => setIsGeneratorOpen(false)}
                onGenerate={handleGenerate}
            />

            {/* Detail View Modal */}
            {selectedPitch && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn" onClick={() => setSelectedPitch(null)}>
                    <div
                        className="relative w-full max-w-2xl bg-[#1c1c1e] border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]"
                        onClick={e => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="p-6 border-b border-white/5 flex items-start justify-between bg-white/[0.02]">
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="px-2 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-[10px] text-purple-400 font-medium uppercase tracking-wider">
                                        Sales Pitch
                                    </div>
                                    <div className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] text-textSecondary">
                                        {selectedPitch.tone}
                                    </div>
                                </div>
                                <h2 className="text-2xl font-bold text-white leading-tight">{selectedPitch.title}</h2>
                            </div>
                            <button
                                onClick={() => setSelectedPitch(null)}
                                className="p-2 rounded-xl hover:bg-white/10 text-textSecondary hover:text-white transition-colors"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Modal Content */}
                        <div className="p-6 overflow-y-auto custom-scrollbar">
                            <div className="bg-[#0a0a0a]/50 rounded-xl border border-white/5 p-5">
                                <p className="text-gray-300 whitespace-pre-wrap leading-relaxed font-sans text-sm">
                                    {selectedPitch.content || selectedPitch.summary}
                                </p>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="p-4 border-t border-white/5 bg-white/[0.02] flex justify-end gap-3">
                            <button
                                onClick={() => {
                                    navigator.clipboard.writeText(selectedPitch.content || selectedPitch.summary);
                                    // Could add toast here
                                }}
                                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-sm font-medium text-white transition-colors border border-white/5"
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                                Copy Text
                            </button>
                            <button
                                onClick={() => setSelectedPitch(null)}
                                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-sm font-medium text-white shadow-lg shadow-purple-500/20 transition-colors"
                            >
                                Done
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Pitches;

