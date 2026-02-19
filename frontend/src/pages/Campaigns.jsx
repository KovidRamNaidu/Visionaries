import React, { useState, useRef, useEffect } from 'react';
import SpotlightCard from '../components/SpotlightCard';
import ChatInterface from '../components/ChatInterface';
import DetailedListModal from '../components/DetailedListModal';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { Megaphone, History, Sparkles, Plus, Loader2 } from 'lucide-react';

// Simple modal for campaign input
const CampaignGeneratorModal = ({ isOpen, onClose, onGenerate }) => {
    if (!isOpen) return null;
    const [formData, setFormData] = useState({ product: '', audience: '', goal: '' });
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
        await onGenerate(null, true); // null data, auto=true
        setLoading(false);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
            <div className="bg-[#1c1c1e] border border-white/10 rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white">✕</button>
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
                        <Sparkles size={20} />
                    </div>
                    <h2 className="text-xl font-bold text-white">Generate Strategy</h2>
                </div>

                <div className="mb-6">
                    <button
                        onClick={handleAutoGenerate}
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:opacity-90 text-white font-medium py-3 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20"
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
                            className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50"
                            placeholder="e.g. AI-powered Coffee Maker"
                            value={formData.product}
                            onChange={(e) => setFormData({ ...formData, product: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm text-textSecondary mb-1">Target Audience</label>
                        <input
                            type="text"
                            className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50"
                            placeholder="e.g. Tech-savvy remote workers"
                            value={formData.audience}
                            onChange={(e) => setFormData({ ...formData, audience: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm text-textSecondary mb-1">Campaign Goal</label>
                        <input
                            type="text"
                            className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50"
                            placeholder="e.g. Increase pre-orders by 20%"
                            value={formData.goal}
                            onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white font-medium py-2 rounded-lg transition-colors flex items-center justify-center gap-2 mt-2"
                    >
                        Create Custom Strategy
                    </button>
                </form>
            </div>
        </div>
    );
};



const Campaigns = () => {
    const [selectedCampaign, setSelectedCampaign] = useState(null);
    const [showAllCampaigns, setShowAllCampaigns] = useState(false);
    const [isGeneratorOpen, setIsGeneratorOpen] = useState(false);
    const [generatedCampaigns, setGeneratedCampaigns] = useState([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const sidebarRef = useRef(null);
    const { user } = useAuth();

    // Default demo data
    const demoCampaigns = [
        { id: 1, title: 'Project Alpha Launch', type: 'Email, Social', summary: 'Multi-channel launch campaign for the new Alpha product line. Targeting existing premium users with early access offers. Est. Reach: 50k.' },
        { id: 2, title: 'Q3 Retention Drive', type: 'In-App, Push', summary: 'Re-engagement campaign for dormant users (inactive > 30 days). Offering 20% discount on annual renewal. Current Open Rate: 12%.' },
        { id: 3, title: 'Holiday Special', type: 'Email', summary: 'Seasonal promotion for the upcoming holiday season. Focus on gift bundles and family plans. Creative assets pending approval.' }
    ];

    const [campaignsList, setCampaignsList] = useState(demoCampaigns);

    const isDemo = user?.email === 'demo@marketmind.ai';

    const handleGenerate = async (formData, isAuto = false) => {
        setIsGenerating(true);
        try {
            const body = isAuto ? { auto_mode: true } : {
                product_name: formData.product,
                target_audience: formData.audience,
                goal: formData.goal,
                auto_mode: false,
                user_email: user?.email
            };
            if (isAuto) body.user_email = user?.email;

            const response = await fetch('http://localhost:8000/generate-campaigns', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
            const data = await response.json();
            if (data.campaigns) {
                // Add new campaigns to the list
                const newCampaigns = data.campaigns.map(c => ({
                    ...c,
                    id: Date.now() + Math.random(),
                }));
                setCampaignsList([...newCampaigns, ...campaignsList]);
                setSelectedCampaign(newCampaigns[0]);
            }
        } catch (error) {
            console.error("Failed to generate campaigns:", error);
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

            const response = await fetch('http://localhost:8000/generate-campaigns', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    chat_context: chatContext,
                    user_email: user?.email
                })
            });

            const data = await response.json();
            if (data.campaigns) {
                const newCampaigns = data.campaigns.map(c => ({
                    ...c,
                    id: Date.now() + Math.random(),
                }));
                setCampaignsList([...newCampaigns, ...campaignsList]);
                setSelectedCampaign(newCampaigns[0]);
            }
        } catch (error) {
            console.error("Failed to generate from chat:", error);
        } finally {
            setIsGenerating(false);
        }
    };

    // Close floating card on outside click
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (selectedCampaign && sidebarRef.current && !sidebarRef.current.contains(e.target)) {
                setSelectedCampaign(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [selectedCampaign]);

    // Show empty state if no campaigns (and not demo, although we default to demo data for now)
    // Actually, let's always show the interface but with empty list if nothing there

    return (
        <div className="space-y-8 animate-fadeIn">
            {/* Header */}
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Campaign Generator</h1>
                    <p className="text-textSecondary">Create multi-channel marketing campaigns using AI.</p>
                </div>
                <button
                    onClick={() => setIsGeneratorOpen(true)}
                    className="text-xs flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors bg-blue-500/10 px-4 py-2 rounded-full border border-blue-500/20"
                >
                    <Plus size={14} />
                    New Campaign
                </button>
            </div>

            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <SpotlightCard
                    className="rounded-3xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl p-6 cursor-pointer hover:bg-white/5 transition-colors"
                >
                    <div className="text-sm text-textSecondary mb-2">Total Campaigns</div>
                    <div className="text-2xl font-bold text-white">{campaignsList.length}</div>
                </SpotlightCard>
                <SpotlightCard className="rounded-3xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl p-6">
                    <div className="text-sm text-textSecondary mb-2">Avg. Conversion</div>
                    <div className="text-2xl font-bold text-green-400">--%</div>
                </SpotlightCard>
                <SpotlightCard
                    className="rounded-3xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl p-6 cursor-pointer hover:bg-white/5 transition-colors group"
                    onClick={() => setSelectedCampaign(campaignsList[0])}
                >
                    <div className="flex items-center gap-2 mb-2">
                        <History size={16} className="text-blue-400" />
                        <span className="text-sm text-textSecondary">Recent Draft</span>
                    </div>
                    <div className="text-sm font-medium text-white truncate group-hover:text-blue-400 transition-colors">
                        {campaignsList[0]?.title || "No campaigns"}
                    </div>
                </SpotlightCard>
            </div>

            {/* Main Interface */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left: AI Chat Input */}
                <div className="lg:col-span-2">
                    <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                        <Megaphone size={18} className="text-blue-400" />
                        Campaign Assistant
                    </h2>
                    <ChatInterface
                        context="campaigns"
                        initialMessage={"I can help you create a new campaign. Click 'New Campaign' to start, or ask me to refine an existing one."}
                        onGenerate={handleChatGeneration}
                    />
                </div>

                {/* Right: Quick Context / History */}
                <div ref={sidebarRef} className="space-y-6 relative">
                    <h2 className="text-lg font-semibold text-white mb-4">Saved Campaigns</h2>

                    {isGenerating && (
                        <div className="p-4 rounded-2xl border border-white/5 bg-white/5 animate-pulse">
                            <div className="h-4 bg-white/10 rounded w-3/4 mb-2"></div>
                            <div className="h-3 bg-white/10 rounded w-1/2"></div>
                        </div>
                    )}

                    <div className="space-y-4">
                        {campaignsList.map((campaign) => (
                            <div key={campaign.id} className="relative">
                                <button
                                    onClick={() => setSelectedCampaign(campaign)}
                                    className={`w-full text-left p-4 rounded-2xl border transition-all duration-300 group
                                        ${selectedCampaign?.id === campaign.id
                                            ? 'bg-blue-500/10 border-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.15)]'
                                            : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                                >
                                    <div className={`font-medium mb-1 ${selectedCampaign?.id === campaign.id ? 'text-blue-300' : 'text-white'}`}>
                                        {campaign.title}
                                    </div>
                                    <div className="text-xs text-textSecondary">
                                        {campaign.status} • {campaign.type}
                                    </div>
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <CampaignGeneratorModal
                isOpen={isGeneratorOpen}
                onClose={() => setIsGeneratorOpen(false)}
                onGenerate={handleGenerate}
            />

            {/* Campaign Detail Modal */}
            {selectedCampaign && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn" onClick={() => setSelectedCampaign(null)}>
                    <div
                        className="relative w-full max-w-2xl bg-[#1c1c1e] border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]"
                        onClick={e => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="p-6 border-b border-white/5 flex items-start justify-between bg-white/[0.02]">
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-[10px] text-blue-400 font-medium uppercase tracking-wider">
                                        Campaign Brief
                                    </div>
                                    <div className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] text-textSecondary">
                                        {selectedCampaign.type}
                                    </div>
                                </div>
                                <h2 className="text-2xl font-bold text-white leading-tight">{selectedCampaign.title}</h2>
                            </div>
                            <button
                                onClick={() => setSelectedCampaign(null)}
                                className="p-2 rounded-xl hover:bg-white/10 text-textSecondary hover:text-white transition-colors"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Modal Content */}
                        <div className="p-6 overflow-y-auto custom-scrollbar">
                            <div className="bg-[#0a0a0a]/50 rounded-xl border border-white/5 p-5">
                                <p className="text-gray-300 whitespace-pre-wrap leading-relaxed font-sans text-sm">
                                    {selectedCampaign.summary}
                                </p>
                                {/* Add more details if available like structure, channels etc */}
                                {selectedCampaign.channels && (
                                    <div className="mt-4 pt-4 border-t border-white/5">
                                        <h4 className="text-sm font-semibold text-white mb-2">Channels</h4>
                                        <div className="flex flex-wrap gap-2">
                                            {selectedCampaign.channels.map(c => (
                                                <span key={c} className="px-2 py-1 rounded-md bg-white/5 text-xs text-textSecondary border border-white/5">{c}</span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="p-4 border-t border-white/5 bg-white/[0.02] flex justify-end gap-3">
                            <button
                                onClick={() => {
                                    navigator.clipboard.writeText(JSON.stringify(selectedCampaign, null, 2));
                                }}
                                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-sm font-medium text-white transition-colors border border-white/5"
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                                Copy Data
                            </button>
                            <button
                                onClick={() => setSelectedCampaign(null)}
                                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-medium text-white shadow-lg shadow-blue-500/20 transition-colors"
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

export default Campaigns;
