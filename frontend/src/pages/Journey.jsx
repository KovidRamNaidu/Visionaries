import React, { useState } from 'react';
import SpotlightCard from '../components/SpotlightCard';
import ChatInterface from '../components/ChatInterface';
import EmptyState from '../components/EmptyState';
import { hasCompanyContext } from '../components/ContextHub';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import UploadModal from '../components/UploadModal';
import {
    Route, Users, ArrowRight, TrendingUp, TrendingDown,
    Target, AlertTriangle, CheckCircle2, Zap, Eye, ShoppingCart, Heart, UploadCloud, RotateCcw
} from 'lucide-react';

const stages = [
    {
        id: 'awareness',
        label: 'Awareness',
        icon: Eye,
        color: 'blue',
        visitors: 10000,
        conversion: 62,
        dropOff: 38,
        description: 'Social media, ads, organic search',
        actions: ['Blog posts', 'Social ads', 'SEO content'],
    },
    {
        id: 'consideration',
        label: 'Consideration',
        icon: Target,
        color: 'purple',
        visitors: 6200,
        conversion: 45,
        dropOff: 55,
        description: 'Product pages, comparisons, reviews',
        actions: ['Email nurture', 'Case studies', 'Webinars'],
    },
    {
        id: 'decision',
        label: 'Decision',
        icon: ShoppingCart,
        color: 'green',
        visitors: 2790,
        conversion: 68,
        dropOff: 32,
        description: 'Pricing page, demo requests, trials',
        actions: ['Free trial', 'Sales call', 'ROI calculator'],
    },
    {
        id: 'retention',
        label: 'Retention',
        icon: Heart,
        color: 'cyan',
        visitors: 1897,
        conversion: 82,
        dropOff: 18,
        description: 'Onboarding, support, upsells',
        actions: ['Onboarding flow', 'NPS survey', 'Loyalty program'],
    },
];

const colorClasses = {
    blue: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20', bar: 'bg-blue-500', pill: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
    purple: { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/20', bar: 'bg-purple-500', pill: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
    green: { bg: 'bg-green-500/10', text: 'text-green-400', border: 'border-green-500/20', bar: 'bg-green-500', pill: 'bg-green-500/10 text-green-400 border-green-500/20' },
    cyan: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/20', bar: 'bg-cyan-500', pill: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' },
};

const nextBestActions = [
    { title: 'Launch Retargeting Campaign', description: 'Target 3,800 visitors who dropped off at consideration stage', urgency: 'high', impact: '+15% conversion' },
    { title: 'Optimize Pricing Page', description: 'A/B test simplified pricing tiers — current page has 32% drop-off', urgency: 'medium', impact: '+8% conversion' },
    { title: 'Send Win-Back Email Series', description: 'Re-engage 410 churned customers from last quarter', urgency: 'medium', impact: '+$12K MRR' },
];

const urgencyColors = {
    high: 'bg-red-500/10 text-red-400 border-red-500/20',
    medium: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    low: 'bg-green-500/10 text-green-400 border-green-500/20',
};

const StatCard = ({ label, value, icon: Icon, color = 'indigo', trend, trendUp }) => (
    <SpotlightCard className="rounded-3xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl p-6" fromColor={`rgba(99, 102, 241, 0.1)`}>
        <div className="flex items-start justify-between mb-3">
            <p className="text-xs text-textSecondary uppercase tracking-wider">{label}</p>
            <div className={`w-9 h-9 rounded-xl ${colorClasses[color]?.bg || 'bg-indigo-500/10'} flex items-center justify-center`}>
                <Icon size={18} className={colorClasses[color]?.text || 'text-indigo-400'} />
            </div>
        </div>
        <p className="text-3xl font-bold text-white mb-1">{value}</p>
        {trend && (
            <div className={`flex items-center gap-1 text-xs ${trendUp ? 'text-green-400' : 'text-red-400'}`}>
                {trendUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                <span>{trend}</span>
            </div>
        )}
    </SpotlightCard>
);

const StageCard = ({ stage, index, isLast }) => {
    const c = colorClasses[stage.color];
    const maxWidth = stage.conversion;
    return (
        <div className="relative">
            <SpotlightCard className={`rounded-2xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl p-5`} fromColor={`rgba(99, 102, 241, 0.08)`}>
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl ${c.bg} flex items-center justify-center`}>
                            <stage.icon size={18} className={c.text} />
                        </div>
                        <div>
                            <h4 className="text-sm font-semibold text-white">{stage.label}</h4>
                            <p className="text-[11px] text-textSecondary">{stage.description}</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-lg font-bold text-white">{stage.visitors.toLocaleString()}</p>
                        <p className="text-[11px] text-textSecondary">visitors</p>
                    </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-3">
                    <div className="flex items-center justify-between text-[11px] mb-1.5">
                        <span className={c.text}>Conversion: {stage.conversion}%</span>
                        <span className="text-red-400/70">Drop-off: {stage.dropOff}%</span>
                    </div>
                    <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                        <div
                            className={`h-full ${c.bar} rounded-full transition-all duration-1000 ease-out`}
                            style={{ width: `${maxWidth}%` }}
                        />
                    </div>
                </div>

                {/* Suggested Actions */}
                <div className="flex flex-wrap gap-1.5">
                    {stage.actions.map((action) => (
                        <span key={action} className={`text-[10px] px-2 py-0.5 rounded-full border ${c.pill}`}>
                            {action}
                        </span>
                    ))}
                </div>
            </SpotlightCard>

            {/* Connector Arrow */}
            {!isLast && (
                <div className="flex justify-center py-1.5">
                    <div className="flex flex-col items-center text-white/20">
                        <div className="w-px h-3 bg-white/10" />
                        <ArrowRight size={14} className="rotate-90" />
                    </div>
                </div>
            )}
        </div>
    );
};

const Journey = () => {
    const { user } = useAuth();
    const {
        journey: hasJourneyData,
        journeyData: structuredData,
        uploadData: globalUploadData,
        clearData
    } = useData();
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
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
    const showData = isDemo || hasJourneyData;

    if (!showData) {
        return (
            <div className="space-y-8 animate-fadeIn">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Customer Journey Prediction</h1>
                    <p className="text-textSecondary">Visualize and predict customer touchpoints across your funnel.</p>
                </div>
                <EmptyState
                    icon={Route}
                    title="No journey data yet"
                    description="Upload your customer journey data to visualize touchpoints and predict conversion paths."
                    accentColor="blue"
                    actionLabel="Upload Data"
                    onAction={() => setIsUploadModalOpen(true)}
                />

                {/* Blur Preview */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 opacity-40 blur-sm pointer-events-none select-none">
                    <div className="lg:col-span-2 space-y-0">
                        <div className="h-64 bg-white/5 rounded-xl border border-white/10"></div>
                    </div>
                </div>

                <UploadModal
                    isOpen={isUploadModalOpen}
                    onClose={() => setIsUploadModalOpen(false)}
                    type="journey"
                    endpoint="http://localhost:8000/upload/pdf?type=journey"
                    formFieldName="files"
                    onUpload={handleDataUpload}
                />
            </div>
        );
    }

    // Merge structured data with defaults
    const displayStats = structuredData?.stats || {
        avg_touchpoints: "4.7",
        conversion_prob: "18.9%",
        churn_risk: "Low"
    };

    const displayStages = structuredData?.stages?.map(s => {
        const original = stages.find(o => o.id === s.id) || stages[0];
        return { ...original, ...s };
    }) || stages;

    const displayActions = structuredData?.next_best_actions || nextBestActions;

    return (
        <div className="space-y-8 animate-fadeIn">
            {/* Header */}
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Customer Journey Prediction</h1>
                    <p className="text-textSecondary">Visualize and predict customer touchpoints across your funnel.</p>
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

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatCard label="Avg. Touchpoints" value={displayStats.avg_touchpoints} icon={Zap} color="blue" trend="+0.3 vs last month" trendUp={true} />
                <StatCard label="Conversion Probability" value={displayStats.conversion_prob} icon={Target} color="green" trend="+2.4% this quarter" trendUp={true} />
                <StatCard label="Churn Risk Score" value={displayStats.churn_risk} icon={AlertTriangle} color="purple" trend="Improved from Medium" trendUp={true} />
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Journey Funnel */}
                <div className="lg:col-span-2 space-y-0">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                            <Route size={18} className="text-blue-400" />
                            Conversion Funnel
                        </h2>
                        <button
                            onClick={() => setIsUploadModalOpen(true)}
                            className="text-xs flex items-center gap-1.5 text-blue-400 hover:text-blue-300 transition-colors bg-blue-500/10 px-3 py-1.5 rounded-full border border-blue-500/20"
                        >
                            <UploadCloud size={12} />
                            Update Data
                        </button>
                    </div>

                    {displayStages.map((stage, i) => (
                        <StageCard key={stage.id} stage={stage} index={i} isLast={i === displayStages.length - 1} />
                    ))}
                </div>

                {/* Chat */}
                <div>
                    <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                        <Route size={18} className="text-blue-400" />
                        Journey Analyst
                    </h2>
                    <ChatInterface
                        context="journey"
                        fileContext={uploadedContext}
                        initialMessage={structuredData
                            ? "I've analyzed your conversion funnel. I can suggest specific optimizations for the awareness or consideration stages."
                            : "I can analyze your customer journey data. Ask me about conversion rates, drop-off points, or optimization strategies."
                        }
                    />
                </div>
            </div>

            {/* Next Best Actions */}
            <div>
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <CheckCircle2 size={18} className="text-green-400" />
                    AI-Recommended Next Best Actions
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {displayActions.map((action, i) => (
                        <SpotlightCard key={i} className="rounded-2xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl p-5">
                            <div className="flex items-center justify-between mb-3">
                                <span className={`text-[10px] px-2 py-0.5 rounded-full border uppercase font-bold tracking-wider ${urgencyColors[action.urgency] || urgencyColors.medium}`}>
                                    {action.urgency} priority
                                </span>
                                <span className="text-xs text-green-400 font-medium">{action.impact}</span>
                            </div>
                            <h4 className="text-sm font-semibold text-white mb-1.5">{action.title}</h4>
                            <p className="text-xs text-textSecondary leading-relaxed">{action.description}</p>
                        </SpotlightCard>
                    ))}
                </div>
            </div>

            <UploadModal
                isOpen={isUploadModalOpen}
                onClose={() => setIsUploadModalOpen(false)}
                type="journey"
                endpoint="http://localhost:8000/upload/pdf?type=journey"
                formFieldName="files"
                onUpload={handleDataUpload}
            />
        </div>
    );
};

export default Journey;
