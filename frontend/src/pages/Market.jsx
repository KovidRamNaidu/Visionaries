import React, { useState, useRef, useEffect, useCallback } from 'react';
import SpotlightCard from '../components/SpotlightCard';
import ChatInterface from '../components/ChatInterface';
import DetailedListModal from '../components/DetailedListModal';
import EmptyState from '../components/EmptyState';
import { hasCompanyContext, getCompanyContext } from '../components/ContextHub';
import { useAuth } from '../context/AuthContext';
import { Globe, TrendingUp, RefreshCw } from 'lucide-react';

const CACHE_KEY = 'marketmind_market_intel';

const Market = () => {
    const [selectedNews, setSelectedNews] = useState(null);
    const [showCompetitors, setShowCompetitors] = useState(false);
    const [intelData, setIntelData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const sidebarRef = useRef(null);

    const { user } = useAuth();
    const [ctx, setCtx] = useState(getCompanyContext());

    useEffect(() => {
        const handleContextUpdate = () => {
            setCtx(getCompanyContext());
        };
        window.addEventListener('context-updated', handleContextUpdate);
        return () => window.removeEventListener('context-updated', handleContextUpdate);
    }, []);
    const isDemo = user?.email === 'demo@marketmind.ai';
    const showData = hasCompanyContext() || isDemo;

    const fetchMarketIntel = useCallback(async (forceRefresh = false) => {
        if (!showData) return;

        // Check localStorage cache first (unless forced refresh)
        if (!forceRefresh) {
            try {
                const cached = localStorage.getItem(CACHE_KEY);
                if (cached) {
                    const { data, companyName } = JSON.parse(cached);
                    const sameCompany = companyName === (ctx?.companyName || 'demo');
                    if (sameCompany && data) {
                        setIntelData(data);
                        return; // Use cached data, skip API call
                    }
                }
            } catch { /* cache read failed, fetch fresh */ }
        }

        setLoading(true);
        setError(null);
        try {
            const response = await fetch('http://localhost:8000/market-intel', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    company_name: ctx?.companyName || (isDemo ? 'NexGen Interactive' : ''),
                    industry: ctx?.industry || (isDemo ? 'Gaming' : ''),
                    product_description: ctx?.productDescription,
                    target_audience: ctx?.targetAudience
                })
            });

            if (!response.ok) throw new Error('Failed to fetch intelligence');
            const data = await response.json();
            setIntelData(data);

            // Save to cache
            localStorage.setItem(CACHE_KEY, JSON.stringify({
                data,
                timestamp: Date.now(),
                companyName: ctx?.companyName || 'demo'
            }));
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [showData, JSON.stringify(ctx), isDemo]);

    useEffect(() => {
        fetchMarketIntel();
    }, [fetchMarketIntel]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (selectedNews && sidebarRef.current && !sidebarRef.current.contains(e.target)) {
                setSelectedNews(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [selectedNews]);

    if (!showData) {
        return (
            <div className="space-y-8">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Market Intelligence</h1>
                    <p className="text-textSecondary">Track competitors and industry trends in real-time.</p>
                </div>
                <EmptyState
                    icon={Globe}
                    title="No market data yet"
                    description="Set up your company profile so the AI can track your competitors, industry news, and market trends relevant to your business."
                    accentColor="blue"
                />
                <div className="lg:col-span-2">
                    <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                        <Globe size={18} className="text-blue-400" />
                        Research Assistant
                    </h2>
                    <ChatInterface
                        context="market"
                        initialMessage={"Ask me about a competitor's pricing or recent news."}
                    />
                </div>
            </div>
        );
    }

    // Default/Fallback data if fetch fails
    const competitorsData = intelData?.competitors || [];
    const newsData = intelData?.news || [];
    const topTrend = intelData?.topTrend || "Analyzing...";
    const marketShift = intelData?.marketShift || "Analyzing...";

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Market Intelligence</h1>
                    <p className="text-textSecondary">Track competitors and industry trends in real-time.</p>
                </div>
                <button
                    onClick={() => fetchMarketIntel(true)}
                    disabled={loading}
                    className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-textSecondary hover:text-white hover:bg-white/10 transition-all disabled:opacity-50"
                    title="Refresh market data"
                >
                    <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                </button>
            </div>

            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <SpotlightCard
                    className="rounded-3xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl p-6 cursor-pointer hover:bg-white/5 transition-colors"
                    onClick={() => setShowCompetitors(true)}
                >
                    <div className="text-sm text-textSecondary mb-2">Competitors Tracked</div>
                    <div className="text-2xl font-bold text-white">
                        {loading ? <span className="animate-pulse">...</span> : competitorsData.length}
                    </div>
                </SpotlightCard>
                <SpotlightCard className="rounded-3xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl p-6">
                    <div className="text-sm text-textSecondary mb-2">Market Shift</div>
                    <div className={`text-2xl font-bold ${loading ? 'text-gray-500' :
                        marketShift === 'Bullish' ? 'text-green-400' :
                            marketShift === 'Bearish' ? 'text-red-400' : 'text-blue-400'
                        }`}>
                        {loading ? <span className="animate-pulse">...</span> : marketShift}
                    </div>
                </SpotlightCard>
                <SpotlightCard
                    className="rounded-3xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl p-6 cursor-pointer hover:bg-white/5 transition-colors group"
                    onClick={() => newsData.length > 0 && setSelectedNews(newsData[0])}
                >
                    <div className="flex items-center gap-2 mb-2">
                        <TrendingUp size={16} className="text-blue-400" />
                        <span className="text-sm text-textSecondary">Top Trend</span>
                    </div>
                    <div className="text-sm font-medium text-white truncate group-hover:text-blue-400 transition-colors">
                        {loading ? <span className="animate-pulse">Loading trend...</span> : topTrend}
                    </div>
                </SpotlightCard>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                        <Globe size={18} className="text-blue-400" />
                        Research Assistant
                    </h2>
                    <ChatInterface
                        context="market"
                        initialMessage={"Ask me about a competitor's pricing or recent news."}
                    />
                </div>

                <div ref={sidebarRef} className="space-y-6 relative">
                    <h2 className="text-lg font-semibold text-white mb-4">News Feed</h2>
                    <div className="space-y-4">
                        {loading ? (
                            // Loading Skeletons
                            [1, 2, 3].map(i => (
                                <div key={i} className="p-4 rounded-2xl border border-white/5 bg-white/5 animate-pulse">
                                    <div className="h-4 bg-white/10 rounded w-3/4 mb-3"></div>
                                    <div className="h-3 bg-white/10 rounded w-1/2"></div>
                                </div>
                            ))
                        ) : (
                            newsData.map((news) => (
                                <div key={news.id} className="relative">
                                    {/* Floating Summary */}
                                    {selectedNews?.id === news.id && (
                                        <div className="absolute right-[105%] top-0 w-[400px] z-50 animate-in fade-in zoom-in-95 duration-300 origin-right">
                                            <SpotlightCard className="rounded-3xl bg-[#0a0a0a]/90 border border-white/10 backdrop-blur-2xl p-6 shadow-2xl shadow-black/50">
                                                <div className="flex items-center gap-2 mb-3 text-blue-400">
                                                    <Globe size={18} />
                                                    <span className="text-xs font-bold uppercase tracking-wider">Market Alert</span>
                                                </div>
                                                <h3 className="text-xl font-bold text-white mb-3">{news.title}</h3>
                                                <p className="text-textSecondary text-sm leading-relaxed mb-4">
                                                    {news.summary}
                                                </p>

                                                {/* Open Link Button */}
                                                <a
                                                    href={news.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-500/10 border border-blue-500/50 text-blue-300 text-xs font-medium hover:bg-blue-500/20 transition-colors mb-4"
                                                >
                                                    Open Article
                                                    <TrendingUp size={12} />
                                                </a>

                                                <div className="flex items-center gap-3 text-[10px] text-textSecondary border-t border-white/5 pt-3">
                                                    <span>{news.source}</span>
                                                    <span>•</span>
                                                    <span className="text-orange-400">High Impact</span>
                                                </div>
                                                <div className="absolute top-8 -right-2 w-4 h-4 bg-[#0a0a0a]/90 border-t border-r border-white/10 rotate-45 transform"></div>
                                            </SpotlightCard>
                                        </div>
                                    )}

                                    <button
                                        onClick={() => setSelectedNews(selectedNews?.id === news.id ? null : news)}
                                        className={`w-full text-left p-4 rounded-2xl border transition-all duration-300 group
                                        ${selectedNews?.id === news.id
                                                ? 'bg-blue-500/10 border-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.15)]'
                                                : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                                    >
                                        <div className={`font-medium mb-1 leading-snug transition-colors ${selectedNews?.id === news.id ? 'text-blue-300' : 'text-white group-hover:text-blue-200'}`}>
                                            {news.title}
                                        </div>
                                        <div className="text-xs text-textSecondary mt-2">{news.source} • {news.time}</div>
                                    </button>
                                </div>
                            )))}
                    </div>
                </div>
            </div>
            <DetailedListModal
                isOpen={showCompetitors}
                onClose={() => setShowCompetitors(false)}
                title="Tracked Competitors"
                items={competitorsData}
                accentColor="blue"
                renderItem={(item) => (
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="font-medium text-white">{item.name}</div>
                            <div className="text-xs text-textSecondary mt-1">{item.segment}</div>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full ${item.trend === 'Rising' ? 'bg-red-500/10 text-red-400' :
                            item.trend === 'Stable' ? 'bg-green-500/10 text-green-400' :
                                'bg-yellow-500/10 text-yellow-400'
                            }`}>{item.trend}</span>
                    </div>
                )}
            />
        </div>
    );
};

export default Market;
