import React, { useState } from 'react';
import SpotlightCard from '../components/SpotlightCard';
import ChatInterface from '../components/ChatInterface';
import EmptyState from '../components/EmptyState';
import { hasCompanyContext } from '../components/ContextHub';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import UploadModal from '../components/UploadModal';
import {
    DollarSign, TrendingUp, TrendingDown, BarChart3,
    Target, ArrowUpRight, Layers, Percent, ShieldCheck, UploadCloud, RotateCcw
} from 'lucide-react';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const scenarios = {
    optimistic: {
        label: 'Optimistic',
        color: 'green',
        mrr: '$142K',
        quarterly: '$426K',
        growth: '+18.5%',
        confidence: '72%',
        data: [65, 72, 78, 82, 88, 95, 100, 108, 115, 122, 132, 142],
    },
    baseline: {
        label: 'Baseline',
        color: 'blue',
        mrr: '$118K',
        quarterly: '$354K',
        growth: '+12.3%',
        confidence: '89%',
        data: [65, 70, 74, 78, 82, 87, 91, 96, 100, 106, 112, 118],
    },
    conservative: {
        label: 'Conservative',
        color: 'purple',
        mrr: '$95K',
        quarterly: '$285K',
        growth: '+6.8%',
        confidence: '95%',
        data: [65, 67, 69, 72, 74, 77, 80, 83, 86, 89, 92, 95],
    },
};

const drivers = [
    { label: 'New Customer Acquisition', value: '+$28K MRR', trend: '+23%', trendUp: true, icon: Target },
    { label: 'Expansion Revenue', value: '+$15K MRR', trend: '+12%', trendUp: true, icon: Layers },
    { label: 'Churn Impact', value: '-$8K MRR', trend: '-3.2%', trendUp: false, icon: TrendingDown },
];

const colorClasses = {
    blue: { bg: 'bg-blue-500/10', text: 'text-blue-400', bar: 'bg-blue-500', border: 'border-blue-500/20', active: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
    green: { bg: 'bg-green-500/10', text: 'text-green-400', bar: 'bg-green-500', border: 'border-green-500/20', active: 'bg-green-500/20 text-green-400 border-green-500/30' },
    purple: { bg: 'bg-purple-500/10', text: 'text-purple-400', bar: 'bg-purple-500', border: 'border-purple-500/20', active: 'bg-purple-500/20 text-purple-400 border-purple-500/30' },
    cyan: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', bar: 'bg-cyan-500', border: 'border-cyan-500/20', active: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30' },
};

const StatCard = ({ label, value, icon: Icon, color = 'blue', sub }) => (
    <SpotlightCard className="rounded-3xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl p-6">
        <div className="flex items-start justify-between mb-3">
            <p className="text-xs text-textSecondary uppercase tracking-wider">{label}</p>
            <div className={`w-9 h-9 rounded-xl ${colorClasses[color]?.bg} flex items-center justify-center`}>
                <Icon size={18} className={colorClasses[color]?.text} />
            </div>
        </div>
        <p className="text-3xl font-bold text-white mb-1">{value}</p>
        {sub && <p className="text-xs text-textSecondary">{sub}</p>}
    </SpotlightCard>
);

const Revenue = () => {
    const [activeScenario, setActiveScenario] = useState('baseline');
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const { user } = useAuth();
    const {
        revenue: hasRevenueData,
        revenueData: structuredData,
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
    const showData = isDemo || hasRevenueData;

    // Merge structured data with defaults
    const displayScenarios = structuredData?.scenarios ? {
        optimistic: { ...scenarios.optimistic, data: Array.isArray(structuredData.scenarios.optimistic?.data) ? structuredData.scenarios.optimistic.data : scenarios.optimistic.data },
        baseline: { ...scenarios.baseline, data: Array.isArray(structuredData.scenarios.baseline?.data) ? structuredData.scenarios.baseline.data : scenarios.baseline.data },
        conservative: { ...scenarios.conservative, data: Array.isArray(structuredData.scenarios.conservative?.data) ? structuredData.scenarios.conservative.data : scenarios.conservative.data },
    } : scenarios;

    const displayDrivers = (Array.isArray(structuredData?.drivers) && structuredData.drivers.length > 0) ? structuredData.drivers : drivers;
    const currentScenario = displayScenarios[activeScenario] || displayScenarios.baseline;
    const c = colorClasses[currentScenario?.color || 'blue'];
    const dataPoints = Array.isArray(currentScenario?.data) ? currentScenario.data : scenarios.baseline.data;
    const maxVal = Math.max(...dataPoints, 1);

    const metrics = {
        mrr: structuredData?.current_mrr || currentScenario?.mrr || scenarios.baseline.mrr,
        quarterly: structuredData?.quarterly_revenue || currentScenario?.quarterly || scenarios.baseline.quarterly,
        growth: structuredData?.annual_growth || currentScenario?.growth || scenarios.baseline.growth,
    };

    if (!showData) {
        return (
            <div className="space-y-8 animate-fadeIn">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Revenue Forecasting</h1>
                    <p className="text-textSecondary">AI-powered revenue projections with scenario modeling.</p>
                </div>
                <EmptyState
                    icon={DollarSign}
                    title="No revenue data yet"
                    description="Upload your financial data to generate AI-powered revenue forecasts and scenario analysis."
                    accentColor="green"
                    actionLabel="Upload Data"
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
                    type="revenue"
                    endpoint="http://localhost:8000/upload/pdf?type=revenue"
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
                    <h1 className="text-3xl font-bold text-white mb-2">Revenue Forecasting</h1>
                    <p className="text-textSecondary">
                        AI-powered revenue projections {structuredData ? "based on your uploaded report" : "with scenario modeling"}.
                    </p>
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
                        className="text-xs flex items-center gap-2 text-green-400 hover:text-green-300 transition-colors bg-green-500/10 px-4 py-2 rounded-full border border-green-500/20"
                    >
                        <UploadCloud size={14} />
                        {structuredData ? "Update Report" : "Upload Data"}
                    </button>
                </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard label="Current MRR" value={metrics.mrr} icon={DollarSign} color={currentScenario.color} sub="Report basis" />
                <StatCard label="Projected Q Revenue" value={metrics.quarterly} icon={BarChart3} color={currentScenario.color} sub="Next quarter" />
                <StatCard label="Growth Rate" value={metrics.growth} icon={TrendingUp} color="green" sub="Annualized" />
                <StatCard label="Confidence" value={currentScenario.confidence} icon={ShieldCheck} color="purple" sub={`${currentScenario.label} scenario`} />
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Chart Area */}
                <div className="lg:col-span-2">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                            <BarChart3 size={18} className={c.text} />
                            Revenue Forecast
                        </h2>
                        {/* Scenario Tabs */}
                        <div className="flex gap-1.5">
                            {Object.entries(displayScenarios).map(([key, s]) => {
                                const sc = colorClasses[s.color || 'blue'];
                                return (
                                    <button
                                        key={key}
                                        onClick={() => setActiveScenario(key)}
                                        className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-all duration-200
                                            ${activeScenario === key
                                                ? sc.active
                                                : 'bg-white/5 text-textSecondary border-white/5 hover:bg-white/10 hover:text-white'
                                            }`}
                                    >
                                        {s.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <SpotlightCard className="rounded-2xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl p-6">
                        {/* Bar Chart */}
                        <div className="flex items-end gap-2 h-52">
                            {currentScenario.data.map((val, i) => {
                                const height = (val / maxVal) * 100;
                                const isFuture = i >= 6;
                                return (
                                    <div key={i} className="flex-1 flex flex-col items-center gap-1.5 group">
                                        <span className="text-[10px] text-textSecondary opacity-0 group-hover:opacity-100 transition-opacity">${val}K</span>
                                        <div className="w-full relative">
                                            <div
                                                className={`w-full rounded-t-lg transition-all duration-700 ease-out ${isFuture ? (c.bar || 'bg-indigo-500') + ' opacity-50' : (c.bar || 'bg-indigo-500')} hover:opacity-100`}
                                                style={{
                                                    height: `${height * 1.8}px`,
                                                    animationDelay: `${i * 60}ms`,
                                                }}
                                            />
                                        </div>
                                        <span className="text-[10px] text-textSecondary">{months[i]}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </SpotlightCard>
                </div>

                {/* Chat */}
                <div>
                    <ChatInterface
                        context="revenue"
                        fileContext={uploadedContext}
                        initialMessage={uploadedContext
                            ? "I've analyzed your report. The charts now reflect your data. What would you like me to deep-dive into?"
                            : "I can analyze revenue trends. Ask about growth drivers, scenarios, or churn impact."
                        }
                    />
                </div>
            </div>

            {/* Revenue Drivers */}
            <div>
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <ArrowUpRight size={18} className="text-green-400" />
                    Key Revenue Drivers
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {displayDrivers.map((driver, i) => (
                        <SpotlightCard key={i} className="rounded-2xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl p-5">
                            <div className="flex items-center justify-between mb-3">
                                <div className={`w-10 h-10 rounded-xl ${driver.trendUp ? 'bg-green-500/10' : 'bg-red-500/10'} flex items-center justify-center`}>
                                    {driver.icon ? <driver.icon size={18} className={driver.trendUp ? 'text-green-400' : 'text-red-400'} /> : <TrendingUp size={18} className="text-indigo-400" />}
                                </div>
                                <span className={`text-xs font-medium ${driver.trendUp ? 'text-green-400' : 'text-red-400'}`}>
                                    {driver.trend}
                                </span>
                            </div>
                            <p className="text-sm text-textSecondary mb-1">{driver.label}</p>
                            <p className="text-xl font-bold text-white">{driver.value}</p>
                        </SpotlightCard>
                    ))}
                </div>
            </div>

            <UploadModal
                isOpen={isUploadModalOpen}
                onClose={() => setIsUploadModalOpen(false)}
                type="revenue"
                endpoint="http://localhost:8000/upload/pdf?type=revenue"
                formFieldName="files"
                onUpload={handleDataUpload}
            />
        </div>
    );
};

export default Revenue;
