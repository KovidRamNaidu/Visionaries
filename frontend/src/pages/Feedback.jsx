import React, { useState } from 'react';
import SpotlightCard from '../components/SpotlightCard';
import ChatInterface from '../components/ChatInterface';
import EmptyState from '../components/EmptyState';
import { hasCompanyContext } from '../components/ContextHub';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import UploadModal from '../components/UploadModal';
import {
    MessageSquareHeart, ThumbsUp, ThumbsDown, Minus,
    TrendingUp, Hash, Lightbulb, AlertCircle, Star,
    Smile, Frown, Meh, BarChart3, UploadCloud, RotateCcw
} from 'lucide-react';

const sentimentData = {
    positive: { label: 'Positive', percent: 64, count: 1280, icon: Smile, color: 'green' },
    neutral: { label: 'Neutral', percent: 22, count: 440, icon: Meh, color: 'blue' },
    negative: { label: 'Negative', percent: 14, count: 280, icon: Frown, color: 'red' },
};

const themes = [
    { label: 'Fast Delivery', count: 342, sentiment: 'positive' },
    { label: 'Pricing', count: 287, sentiment: 'negative' },
    { label: 'Customer Support', count: 256, sentiment: 'positive' },
    { label: 'Product Quality', count: 231, sentiment: 'positive' },
    { label: 'Onboarding', count: 198, sentiment: 'neutral' },
    { label: 'UI/UX', count: 176, sentiment: 'positive' },
    { label: 'Documentation', count: 154, sentiment: 'neutral' },
    { label: 'Integrations', count: 143, sentiment: 'negative' },
    { label: 'Mobile App', count: 128, sentiment: 'neutral' },
    { label: 'API Reliability', count: 112, sentiment: 'positive' },
];

const recentFeedback = [
    { id: 1, text: '"The new dashboard is incredibly intuitive. Love the real-time updates!"', source: 'G2 Review', sentiment: 'positive', timestamp: '2h ago', rating: 5 },
    { id: 2, text: '"Pricing feels steep for small teams. Would appreciate a startup tier."', source: 'Support Ticket', sentiment: 'negative', timestamp: '3h ago', rating: 2 },
    { id: 3, text: '"Integration with Slack was seamless. Our team adopted it within a day."', source: 'NPS Survey', sentiment: 'positive', timestamp: '5h ago', rating: 5 },
    { id: 4, text: '"The mobile experience needs work. Some features are missing compared to desktop."', source: 'App Store', sentiment: 'negative', timestamp: '6h ago', rating: 3 },
    { id: 5, text: '"Documentation is decent but could use more code examples for edge cases."', source: 'GitHub Issue', sentiment: 'neutral', timestamp: '8h ago', rating: 3 },
];

const actionItems = [
    { title: 'Address Pricing Concerns', description: 'Launch a startup-friendly tier targeting teams under 10 — 287 mentions of pricing pain points', priority: 'high', impact: 'Reduce churn by ~8%' },
    { title: 'Improve Mobile Experience', description: 'Feature parity audit between mobile and desktop apps — 128 mobile-related feedback items', priority: 'high', impact: '+15% mobile engagement' },
    { title: 'Expand Integration Docs', description: 'Add code examples for top 10 integrations — documentation mentioned in 154 feedback items', priority: 'medium', impact: 'Reduce support tickets ~20%' },
];

const sentimentColors = {
    positive: { bg: 'bg-green-500/10', text: 'text-green-400', bar: 'bg-green-500', border: 'border-green-500/20', pill: 'bg-green-500/10 text-green-400 border-green-500/20' },
    neutral: { bg: 'bg-blue-500/10', text: 'text-blue-400', bar: 'bg-blue-500', border: 'border-blue-500/20', pill: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
    negative: { bg: 'bg-red-500/10', text: 'text-red-400', bar: 'bg-red-500', border: 'border-red-500/20', pill: 'bg-red-500/10 text-red-400 border-red-500/20' },
};

const priorityColors = {
    high: 'bg-red-500/10 text-red-400 border-red-500/20',
    medium: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    low: 'bg-green-500/10 text-green-400 border-green-500/20',
};

const StatCard = ({ label, value, icon: Icon, color = 'green', sub }) => {
    const colorMap = {
        green: { bg: 'bg-green-500/10', text: 'text-green-400' },
        blue: { bg: 'bg-blue-500/10', text: 'text-blue-400' },
        purple: { bg: 'bg-purple-500/10', text: 'text-purple-400' },
        cyan: { bg: 'bg-cyan-500/10', text: 'text-cyan-400' },
    };
    const c = colorMap[color] || colorMap.green;
    return (
        <SpotlightCard className="rounded-3xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl p-6">
            <div className="flex items-start justify-between mb-3">
                <p className="text-xs text-textSecondary uppercase tracking-wider">{label}</p>
                <div className={`w-9 h-9 rounded-xl ${c.bg} flex items-center justify-center`}>
                    <Icon size={18} className={c.text} />
                </div>
            </div>
            <p className="text-3xl font-bold text-white mb-1">{value}</p>
            {sub && <p className="text-xs text-textSecondary">{sub}</p>}
        </SpotlightCard>
    );
};

const Feedback = () => {
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const { user } = useAuth();
    const {
        feedback: hasFeedbackData,
        feedbackData: structuredData,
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

    const isDemo = user?.email === 'demo@marketmind.ai';
    const showData = isDemo || hasFeedbackData;

    // Merge structured data with defaults
    const displaySentiment = structuredData?.sentiment_breakdown ? {
        positive: { ...sentimentData.positive, ...structuredData.sentiment_breakdown.positive },
        neutral: { ...sentimentData.neutral, ...structuredData.sentiment_breakdown.neutral },
        negative: { ...sentimentData.negative, ...structuredData.sentiment_breakdown.negative },
    } : sentimentData;

    const displayThemes = structuredData?.themes || themes;
    const displayRecent = structuredData?.recent_feedback || recentFeedback;
    const displayActions = structuredData?.action_items || actionItems;

    if (!showData) {
        return (
            <div className="space-y-8 animate-fadeIn">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Feedback Learning Engine</h1>
                    <p className="text-textSecondary">Aggregate and analyze customer feedback to surface actionable patterns.</p>
                </div>
                <EmptyState
                    icon={MessageSquareHeart}
                    title="No feedback data yet"
                    description="Upload your customer feedback to unlock AI-powered sentiment analysis and pattern detection."
                    accentColor="purple"
                    actionLabel="Upload Feedback"
                    onAction={() => setIsUploadModalOpen(true)}
                />

                {/* Blur Preview */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 opacity-40 blur-sm pointer-events-none select-none">
                    <div className="lg:col-span-2">
                        <div className="h-64 bg-white/5 rounded-xl border border-white/10"></div>
                    </div>
                </div>

                <UploadModal
                    isOpen={isUploadModalOpen}
                    onClose={() => setIsUploadModalOpen(false)}
                    type="feedback"
                    endpoint="http://localhost:8000/upload/pdf?type=feedback"
                    formFieldName="files"
                    onUpload={handleDataUpload}
                />
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-fadeIn">
            {/* Header */}
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Feedback Learning Engine</h1>
                    <p className="text-textSecondary">Aggregate and analyze customer feedback to surface actionable patterns.</p>
                </div>
                <div className="flex gap-3">
                    {structuredData && (
                        <button
                            onClick={() => clearData()}
                            className="text-xs flex items-center gap-2 text-textSecondary hover:text-white transition-colors bg-white/5 px-4 py-2 rounded-full border border-white/5"
                        >
                            <RotateCcw size={14} />
                            Reset View
                        </button>
                    )}
                    <button
                        onClick={() => setIsUploadModalOpen(true)}
                        className="text-xs flex items-center gap-2 text-purple-400 hover:text-purple-300 transition-colors bg-purple-500/10 px-4 py-2 rounded-full border border-purple-500/20"
                    >
                        <UploadCloud size={14} />
                        {structuredData ? "Update Report" : "Import Feedback"}
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatCard label="Overall Sentiment" value="78/100" icon={Star} color="green" sub="Trending upward +3 pts" />
                <StatCard label="Feedback Processed" value="2,000" icon={BarChart3} color="blue" sub="Last 30 days" />
                <StatCard label="Top Theme" value="Fast Delivery" icon={Hash} color="purple" sub="342 mentions" />
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    {/* Sentiment Breakdown */}
                    <div>
                        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                            <BarChart3 size={18} className="text-blue-400" />
                            Sentiment Breakdown
                        </h2>
                        <SpotlightCard className="rounded-2xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl p-5">
                            <div className="space-y-4">
                                {Object.entries(displaySentiment).map(([key, data]) => {
                                    const sc = sentimentColors[key];
                                    return (
                                        <div key={key} className="flex items-center gap-4">
                                            <div className={`w-9 h-9 rounded-xl ${sc.bg} flex items-center justify-center shrink-0`}>
                                                <data.icon size={16} className={sc.text} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="text-sm text-white font-medium">{data.label}</span>
                                                    <span className="text-xs text-textSecondary">{data.count} ({data.percent}%)</span>
                                                </div>
                                                <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden">
                                                    <div
                                                        className={`h-full ${sc.bar} rounded-full transition-all duration-1000 ease-out`}
                                                        style={{ width: `${data.percent}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </SpotlightCard>
                    </div>

                    {/* Theme Clusters */}
                    <div>
                        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                            <Hash size={18} className="text-purple-400" />
                            Theme Clusters
                        </h2>
                        <SpotlightCard className="rounded-2xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl p-5">
                            <div className="flex flex-wrap gap-2">
                                {displayThemes.map((theme) => {
                                    const sc = sentimentColors[theme.sentiment || 'neutral'];
                                    const scale = Math.max(0.7, Math.min(1.2, (theme.count || 100) / 250));
                                    return (
                                        <span
                                            key={theme.label}
                                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-all hover:scale-105 cursor-default ${sc.pill}`}
                                            style={{ fontSize: `${scale * 0.75}rem` }}
                                        >
                                            {theme.label}
                                            <span className="opacity-60">({theme.count})</span>
                                        </span>
                                    );
                                })}
                            </div>
                        </SpotlightCard>
                    </div>

                    {/* Recent Feedback */}
                    <div>
                        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                            <MessageSquareHeart size={18} className="text-cyan-400" />
                            Recent Feedback
                        </h2>
                        <div className="space-y-3">
                            {displayRecent.map((item, idx) => {
                                const sc = sentimentColors[item.sentiment || 'neutral'];
                                return (
                                    <SpotlightCard key={idx} className="rounded-2xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl p-4">
                                        <div className="flex items-start gap-3">
                                            <div className={`w-8 h-8 rounded-lg ${sc.bg} flex items-center justify-center shrink-0 mt-0.5`}>
                                                {item.sentiment === 'positive' ? <ThumbsUp size={14} className={sc.text} /> :
                                                    item.sentiment === 'negative' ? <ThumbsDown size={14} className={sc.text} /> :
                                                        <Minus size={14} className={sc.text} />}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm text-white/90 leading-relaxed mb-2 italic">
                                                    {item.text.length > 150 ? item.text.substring(0, 150) + "..." : item.text}
                                                </p>
                                                <div className="flex items-center gap-3 flex-wrap">
                                                    <span className={`text-[10px] px-2 py-0.5 rounded-full border ${sc.pill}`}>
                                                        {item.sentiment}
                                                    </span>
                                                    <span className="text-[11px] text-textSecondary">{item.source || "Report"}</span>
                                                    <span className="text-[11px] text-textSecondary">{item.timestamp || "Recent"}</span>
                                                    <div className="flex items-center gap-0.5">
                                                        {Array.from({ length: 5 }).map((_, i) => (
                                                            <Star key={i} size={10} className={i < (item.rating || 5) ? 'text-amber-400 fill-amber-400' : 'text-white/10'} />
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </SpotlightCard>
                                );
                            })}
                        </div>
                    </div>
                </div>

                <div>
                    <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                        <MessageSquareHeart size={18} className="text-purple-400" />
                        Feedback Analyst
                    </h2>
                    <ChatInterface
                        context="feedback"
                        fileContext={uploadedContext}
                        initialMessage={structuredData
                            ? "I've analyzed your feedback report. I can help you deep-dive into specific themes or sentiment drivers."
                            : "I can analyze your customer feedback patterns. Ask about sentiment trends, common themes, or specific product areas."
                        }
                    />
                </div>
            </div>

            {/* AI Action Items */}
            <div>
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Lightbulb size={18} className="text-amber-400" />
                    AI-Generated Action Items
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {displayActions.map((item, i) => (
                        <SpotlightCard key={i} className="rounded-2xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl p-5">
                            <div className="flex items-center justify-between mb-3">
                                <span className={`text-[10px] px-2 py-0.5 rounded-full border uppercase font-bold tracking-wider ${priorityColors[item.priority] || priorityColors.medium}`}>
                                    {item.priority} priority
                                </span>
                                <span className="text-xs text-green-400 font-medium">{item.impact}</span>
                            </div>
                            <h4 className="text-sm font-semibold text-white mb-1.5">{item.title}</h4>
                            <p className="text-xs text-textSecondary leading-relaxed">{item.description}</p>
                        </SpotlightCard>
                    ))}
                </div>
            </div>

            <UploadModal
                isOpen={isUploadModalOpen}
                onClose={() => setIsUploadModalOpen(false)}
                type="feedback"
                endpoint="http://localhost:8000/upload/pdf?type=feedback"
                formFieldName="files"
                onUpload={handleDataUpload}
            />
        </div>
    );
};

export default Feedback;
