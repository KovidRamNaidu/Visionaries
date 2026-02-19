import React, { useState, useEffect } from 'react';
import {
    Megaphone,
    MessageSquareText,
    Users,
    ArrowUpRight,
    Sparkles,
    Zap,
    Building2,
    Rocket,
    ArrowRight,
    Globe,
    LineChart
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import SpotlightCard from '../components/SpotlightCard';
import DetailedListModal from '../components/DetailedListModal';
import { useAuth } from '../context/AuthContext';
import { hasCompanyContext, getCompanyContext } from '../components/ContextHub';

const QuickAction = ({ icon: Icon, title, desc, to, color = "blue" }) => {
    const navigate = useNavigate();
    const colorMap = {
        blue: { from: "rgba(59, 130, 246, 0.15)", text: "text-blue-400", bg: "bg-blue-500/10" },
        purple: { from: "rgba(168, 85, 247, 0.15)", text: "text-purple-400", bg: "bg-purple-500/10" },
        green: { from: "rgba(34, 197, 94, 0.15)", text: "text-green-400", bg: "bg-green-500/10" },
        cyan: { from: "rgba(6, 182, 212, 0.15)", text: "text-cyan-400", bg: "bg-cyan-500/10" },
        orange: { from: "rgba(249, 115, 22, 0.15)", text: "text-orange-400", bg: "bg-orange-500/10" },
    };
    const c = colorMap[color] || colorMap.blue;
    return (
        <SpotlightCard
            className="rounded-3xl bg-[#1c1c1e]/40 border border-white/5 text-left transition-all duration-300 hover:scale-[1.02]"
            fromColor={c.from}
        >
            <button onClick={() => navigate(to)} className="p-6 w-full h-full text-left">
                <div className={`absolute top-0 right-0 p-4 opacity-50 ${c.text}`}>
                    <ArrowUpRight size={20} />
                </div>
                <div className={`w-12 h-12 rounded-2xl ${c.bg} flex items-center justify-center mb-4 ${c.text} transition-colors`}>
                    <Icon size={24} />
                </div>
                <h3 className="text-xl font-semibold text-white mb-1">{title}</h3>
                <p className="text-sm text-textSecondary">{desc}</p>
            </button>
        </SpotlightCard>
    )
}

const StatCard = ({ label, value, trend, trendUp, onClick }) => (
    <SpotlightCard
        className={`rounded-3xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl ${onClick ? 'cursor-pointer hover:bg-white/5 transition-colors group' : ''}`}
        onClick={onClick}
    >
        <div className="p-6">
            <div className="flex justify-between items-start mb-4">
                <span className={`text-sm font-medium transition-colors ${onClick ? 'text-textSecondary group-hover:text-white' : 'text-textSecondary'}`}>{label}</span>
                <span className={`text-xs px-2 py-1 rounded-full ${trendUp ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                    {trend}
                </span>
            </div>
            <div className="text-3xl font-bold text-white tracking-tight">{value}</div>
        </div>
    </SpotlightCard>
)

const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
};

const Dashboard = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [stats, setStats] = useState({ campaigns: [], leads: [], pitches: [], total: [] });
    const [recentActivity, setRecentActivity] = useState([]);
    const [selectedStatType, setSelectedStatType] = useState(null);
    const [context, setContext] = useState(getCompanyContext());

    // Check if user is demo
    const isDemo = user?.email === 'demo@marketmind.ai';
    const firstName = user?.name?.split(' ')[0] || 'User';

    useEffect(() => {
        // Refresh context when it changes
        const handleContextUpdate = () => {
            setContext(getCompanyContext());
        };
        window.addEventListener('context-updated', handleContextUpdate);
        return () => window.removeEventListener('context-updated', handleContextUpdate);
    }, []);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                // In a real app, you might want to proxy this through your backend
                // or ensure CORS is set up correctly in main.py
                const response = await fetch('http://localhost:8000/conversations');
                if (!response.ok) throw new Error('Failed to fetch stats');

                const data = await response.json();

                // Filter conversations by user (if not demo, though the backend endpoint sends all for now or filters by query param)
                // The backend `list_conversations` can take `user_email`.
                // For now, let's assume we want to show all for the current user.

                let myConvos = data;
                if (!isDemo && user?.email) {
                    // Filter client-side if needed, or better, pass param if backend supports it
                    // Looking at main.py: `list_conversations(user_email: str = None)`
                    // We should probably fetch with the email query param if implemented
                    const userResponse = await fetch(`http://localhost:8000/conversations?user_email=${encodeURIComponent(user.email)}`);
                    if (userResponse.ok) {
                        myConvos = await userResponse.json();
                    }
                }

                // Categorize
                const campaigns = myConvos.filter(c => c.context === 'campaigns');
                const leads = myConvos.filter(c => c.context === 'leads');
                const pitches = myConvos.filter(c => c.context === 'pitches');

                setStats({
                    campaigns,
                    leads,
                    pitches,
                    total: myConvos
                });

                // Recent Activity: Map conversations to activity items
                const activity = myConvos
                    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
                    .slice(0, 3)
                    .map(c => ({
                        id: c.id,
                        text: c.summary || `New ${c.context} conversation`,
                        time: new Date(c.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                        icon: c.context === 'campaigns' ? Megaphone :
                            c.context === 'leads' ? Users :
                                c.context === 'pitches' ? MessageSquareText : Sparkles,
                        route: '/history'
                    }));

                setRecentActivity(activity);

            } catch (err) {
                console.error("Error fetching dashboard stats:", err);
            }
        };

        fetchStats();
    }, [user, isDemo]);

    return (
        <div className="space-y-8">
            {/* Header Section */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">
                        {getGreeting()}, {firstName}.
                    </h1>
                    <p className="text-textSecondary text-lg">
                        {context?.companyName
                            ? <>{context.companyName} — Your AI Command Center is active.</>
                            : 'Your AI Command Center is active and ready.'
                        }
                    </p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-textSecondary backdrop-blur-md">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                    </span>
                    System Online
                </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    label="Campaign Chats"
                    value={isDemo ? "3" : String(stats.campaigns.length)}
                    trend={isDemo ? "+12%" : stats.campaigns.length > 0 ? "Active" : "New"}
                    trendUp={true}
                    onClick={() => {
                        if (isDemo) return;
                        setSelectedStatType('campaigns');
                    }}
                />
                <StatCard
                    label="Lead Sessions"
                    value={isDemo ? "14" : String(stats.leads.length)}
                    trend={isDemo ? "+5 New" : stats.leads.length > 0 ? "Active" : "Start"}
                    trendUp={true}
                    onClick={() => {
                        if (isDemo) return;
                        setSelectedStatType('leads');
                    }}
                />
                <StatCard
                    label="Total Conversations"
                    value={isDemo ? "24" : String(stats.total.length)}
                    trend={isDemo ? "+8%" : stats.total.length > 0 ? "Growing" : "Explore"}
                    trendUp={true}
                    onClick={() => {
                        if (isDemo) return;
                        setSelectedStatType('total');
                    }}
                />
            </div>

            {/* Quick Actions Grid */}
            <h2 className="text-xl font-semibold text-white mt-8 mb-4 flex items-center gap-2">
                <Sparkles size={18} className="text-yellow-400" />
                Quick Actions
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <QuickAction
                    to="/research"
                    icon={Globe}
                    title="Market Intel"
                    desc="Research competitors and track industry trends."
                    color="cyan"
                />
                <QuickAction
                    to="/research"
                    icon={Users}
                    title="Score New Leads"
                    desc="Upload CSV to rank potential customers."
                    color="green"
                />
                <QuickAction
                    to="/outreach"
                    icon={Megaphone}
                    title="Generate Campaign"
                    desc="Create a full multi-channel strategy in seconds."
                    color="blue"
                />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                <QuickAction
                    to="/outreach"
                    icon={MessageSquareText}
                    title="Draft Sales Pitch"
                    desc="Personalized outreach for high-value clients."
                    color="purple"
                />
                <QuickAction
                    to="/analytics"
                    icon={LineChart}
                    title="Business Insights"
                    desc="Upload reports and get strategic analysis."
                    color="orange"
                />
            </div>

            {/* Recent Activity */}
            {recentActivity.length > 0 && (
                <>
                    <h2 className="text-xl font-semibold text-white mt-8 mb-4 flex items-center gap-2">
                        <Zap size={18} className="text-orange-400" />
                        Recent Activity
                    </h2>
                    <SpotlightCard className="rounded-3xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl">
                        <div className="p-6 divide-y divide-white/5">
                            {recentActivity.map((item) => (
                                <div key={item.id} className="py-4 flex items-center justify-between first:pt-0 last:pb-0">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-textSecondary">
                                            <item.icon size={18} />
                                        </div>
                                        <div>
                                            <div className="text-sm font-medium text-white">{item.text}</div>
                                            <div className="text-xs text-textSecondary">{item.time}</div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => navigate(item.route)}
                                        className="text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors"
                                    >
                                        View
                                    </button>
                                </div>
                            ))}
                        </div>
                    </SpotlightCard>
                </>
            )}

            {/* Detailed List Modal */}
            <DetailedListModal
                isOpen={!!selectedStatType}
                onClose={() => setSelectedStatType(null)}
                title={
                    selectedStatType === 'campaigns' ? 'Campaign Conversations' :
                        selectedStatType === 'leads' ? 'Lead Scoring Sessions' : 'All Conversations'
                }
                items={selectedStatType ? stats[selectedStatType] : []}
                accentColor={
                    selectedStatType === 'campaigns' ? 'purple' :
                        selectedStatType === 'leads' ? 'green' : 'blue'
                }
                renderItem={(item) => (
                    <div className="flex flex-col gap-1 w-full" onClick={() => {
                        navigate('/history');
                    }}>
                        <div className="font-medium text-white truncate">
                            {item.summary || item.messages?.[0]?.text?.substring(0, 50) || "Conversation"}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-textSecondary">
                            <span className="capitalize px-1.5 py-0.5 rounded bg-white/5">{item.context}</span>
                            <span>•</span>
                            <span>{new Date(item.timestamp || Date.now()).toLocaleDateString()}</span>
                        </div>
                    </div>
                )}
            />
        </div>
    );
};

export default Dashboard;
