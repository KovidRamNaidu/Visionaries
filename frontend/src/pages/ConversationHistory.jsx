
import React, { useState, useEffect } from 'react';
import { Bot, User, ChevronDown, ChevronUp, Filter, Megaphone, MessageSquareText, Users, Globe, LineChart, Clock, MessageCircle, Search, Loader2, Trash2, Download } from 'lucide-react';
import SpotlightCard from '../components/SpotlightCard';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const categories = [
    { key: 'all', label: 'All', icon: Filter, color: 'white' },
    { key: 'campaigns', label: 'Campaigns', icon: Megaphone, color: 'blue' },
    { key: 'pitches', label: 'Pitches', icon: MessageSquareText, color: 'purple' },
    { key: 'leads', label: 'Leads', icon: Users, color: 'green' },
    { key: 'market', label: 'Market Intel', icon: Globe, color: 'cyan' },
    { key: 'insights', label: 'Insights', icon: LineChart, color: 'orange' },
];

const contextToColor = {
    campaigns: 'blue',
    pitches: 'purple',
    leads: 'green',
    market: 'cyan',
    insights: 'orange',
    default: 'white',
};

const contextToLabel = {
    campaigns: 'Campaign',
    pitches: 'Pitch',
    leads: 'Lead',
    market: 'Market Intel',
    insights: 'Insight',
    default: 'Chat',
};

const colorMap = {
    blue: { pill: 'bg-blue-500/10 text-blue-400 border-blue-500/20', glow: 'shadow-blue-500/10' },
    purple: { pill: 'bg-purple-500/10 text-purple-400 border-purple-500/20', glow: 'shadow-purple-500/10' },
    green: { pill: 'bg-green-500/10 text-green-400 border-green-500/20', glow: 'shadow-green-500/10' },
    cyan: { pill: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20', glow: 'shadow-cyan-500/10' },
    orange: { pill: 'bg-orange-500/10 text-orange-400 border-orange-500/20', glow: 'shadow-orange-500/10' },
    white: { pill: 'bg-white/10 text-white border-white/20', glow: '' },
};

const API_BASE = 'http://localhost:8000';

function timeAgo(isoString) {
    const now = new Date();
    const then = new Date(isoString);
    const diffMs = now - then;
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    const diffDay = Math.floor(diffHr / 24);
    if (diffDay === 1) return 'Yesterday';
    return `${diffDay} days ago`;
}

function normalizeConversation(conv) {
    const color = contextToColor[conv.context] || 'white';
    const categoryLabel = contextToLabel[conv.context] || 'Chat';
    const messages = (conv.messages || []).map((m, i) => ({
        id: m.id || i + 1,
        text: m.text,
        isAi: m.role === 'model',
    }));
    return {
        id: conv.id,
        category: conv.context,
        categoryLabel,
        color,
        title: conv.title || 'Untitled Chat',
        summary: conv.summary || '',
        timestamp: conv.timestamp ? timeAgo(conv.timestamp) : 'Unknown',
        messageCount: conv.message_count || messages.length,
        messages,
    };
}

const ChatBubble = ({ message }) => (
    <div className={`flex gap-3 ${message.isAi ? '' : 'flex-row-reverse'}`}>
        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 
            ${message.isAi ? 'bg-indigo-500/10 text-indigo-400' : 'bg-zinc-700/50 text-white'}`}>
            {message.isAi ? <Bot size={16} /> : <User size={16} />}
        </div>
        <div className={`max-w-[80%] ${message.isAi ? '' : 'text-right'}`}>
            <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-line
                ${message.isAi
                    ? 'bg-[#1c1c1e]/80 text-textPrimary rounded-tl-sm border border-white/5'
                    : 'bg-indigo-600/80 text-white rounded-tr-sm'}`}>
                {message.text}
            </div>
        </div>
    </div>
);

const ConversationCard = ({ conversation }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [confirmingDelete, setConfirmingDelete] = useState(false);
    const colors = colorMap[conversation.color] || colorMap.white;

    const handleDelete = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (confirmingDelete) {
            conversation.onDelete(conversation.id);
        } else {
            setConfirmingDelete(true);
            // Auto-cancel after 3 seconds
            setTimeout(() => setConfirmingDelete(false), 3000);
        }
    };

    const handleCancelDelete = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setConfirmingDelete(false);
    };

    const handleExport = (e) => {
        e.preventDefault();
        e.stopPropagation();
        conversation.onExport(conversation);
    };

    return (
        <SpotlightCard className={`group relative rounded-3xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl overflow-visible transition-all duration-300 ${isExpanded ? `shadow-2xl ${colors.glow}` : ''}`}>
            {/* Card Body — clickable to expand */}
            <div
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full text-left p-6 cursor-pointer"
            >
                <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3 flex-wrap">
                        <span className={`text-xs px-2.5 py-1 rounded-full border ${colors.pill}`}>
                            {conversation.categoryLabel}
                        </span>
                        <div className="flex items-center gap-1.5 text-[11px] text-textSecondary">
                            <Clock size={12} />
                            <span>{conversation.timestamp}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-textSecondary">
                            <MessageCircle size={12} />
                            <span>{conversation.messageCount} messages</span>
                        </div>
                    </div>

                    {/* Action Buttons + Chevron */}
                    <div className="flex items-center gap-1 shrink-0">
                        <button
                            onClick={handleExport}
                            className="p-2 rounded-lg text-textSecondary hover:text-indigo-400 hover:bg-white/10 transition-all opacity-0 group-hover:opacity-100"
                            title="Export conversation"
                        >
                            <Download size={16} />
                        </button>
                        {confirmingDelete ? (
                            <div className="flex items-center gap-1 animate-in fade-in duration-200" onClick={e => e.stopPropagation()}>
                                <button
                                    onClick={handleDelete}
                                    className="px-2.5 py-1 rounded-lg text-xs font-medium bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 transition-all"
                                >
                                    Delete?
                                </button>
                                <button
                                    onClick={handleCancelDelete}
                                    className="p-1.5 rounded-lg text-textSecondary hover:text-white hover:bg-white/10 transition-all"
                                >
                                    ✕
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={handleDelete}
                                className="p-2 rounded-lg text-textSecondary hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
                                title="Delete conversation"
                            >
                                <Trash2 size={16} />
                            </button>
                        )}
                        <div className="text-textSecondary group-hover:text-white transition-colors ml-1">
                            {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                        </div>
                    </div>
                </div>

                <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-white/90 transition-colors">
                    {conversation.title}
                </h3>
                <p className="text-sm text-textSecondary leading-relaxed line-clamp-2">
                    {conversation.summary}
                </p>
            </div>

            {isExpanded && (
                <div className="border-t border-white/5 animate-in fade-in duration-200">
                    <div className="px-6 py-4 space-y-4 max-h-[400px] overflow-y-auto custom-scrollbar">
                        <div className="text-xs font-bold uppercase tracking-wider text-textSecondary mb-3">Full Conversation</div>
                        {conversation.messages.length > 0 ? (
                            conversation.messages.map(msg => (
                                <ChatBubble key={msg.id} message={msg} />
                            ))
                        ) : (
                            <p className="text-sm text-textSecondary text-center py-4">No messages recorded.</p>
                        )}
                    </div>
                </div>
            )}
        </SpotlightCard>
    );
};

const ConversationHistory = () => {
    const [activeCategory, setActiveCategory] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [conversations, setConversations] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const { user } = useAuth();
    const { toast } = useToast();

    // Fetch conversations from API on mount (scoped to current user)
    useEffect(() => {
        const fetchConversations = async () => {
            setIsLoading(true);
            try {
                const email = user?.email || 'anonymous';
                const res = await fetch(`${API_BASE}/conversations?user_email=${encodeURIComponent(email)}`);
                if (res.ok) {
                    const data = await res.json();
                    const normalized = data.map(normalizeConversation);
                    setConversations(normalized);
                }
            } catch (err) {
                console.error('Failed to fetch conversations:', err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchConversations();
    }, [user]);

    const handleDelete = async (id) => {
        try {
            const res = await fetch(`${API_BASE}/conversations/${id}`, { method: 'DELETE' });
            if (res.ok) {
                setConversations(prev => prev.filter(c => c.id !== id));
                toast.success("Conversation deleted");
            } else {
                toast.error("Failed to delete conversation");
            }
        } catch (err) {
            toast.error("Error deleting conversation");
        }
    };

    const handleExport = (conversation) => {
        const content = conversation.messages
            .map(m => `[${m.isAi ? 'AI' : 'User'}] ${m.text}`)
            .join('\n\n');

        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `conversation-${conversation.id}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.success("Conversation exported");
    };

    const filtered = conversations.filter(conv => {
        const matchesCategory = activeCategory === 'all' || conv.category === activeCategory;
        const matchesSearch = searchQuery === '' ||
            conv.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            conv.summary.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    const categoryCounts = categories.map(cat => ({
        ...cat,
        count: cat.key === 'all'
            ? conversations.length
            : conversations.filter(c => c.category === cat.key).length,
    }));

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white mb-2">Conversation History</h1>
                <p className="text-textSecondary">All your past AI sessions, summarized and searchable.</p>
            </div>

            {/* Search Bar */}
            <div className="relative">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-textSecondary" />
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search conversations..."
                    className="w-full bg-[#1c1c1e]/60 text-white placeholder-textSecondary rounded-2xl py-3.5 pl-12 pr-5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500/50 border border-white/5 backdrop-blur-xl transition-all"
                />
            </div>

            {/* Category Filter Tabs */}
            <div className="flex flex-wrap gap-2">
                {categoryCounts.map((cat) => {
                    const Icon = cat.icon;
                    const isActive = activeCategory === cat.key;
                    return (
                        <button
                            key={cat.key}
                            onClick={() => setActiveCategory(cat.key)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium border transition-all duration-200
                                ${isActive
                                    ? `${colorMap[cat.color].pill} border-opacity-50 shadow-lg ${colorMap[cat.color].glow}`
                                    : 'bg-white/5 text-textSecondary border-white/5 hover:bg-white/10 hover:text-white'
                                }`}
                        >
                            <Icon size={14} />
                            <span>{cat.label}</span>
                            <span className={`ml-1 px-1.5 py-0.5 rounded-full text-[10px] ${isActive ? 'bg-white/10' : 'bg-white/5'}`}>
                                {cat.count}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Conversation List */}
            <div className="space-y-4">
                {isLoading ? (
                    <div className="text-center py-16">
                        <Loader2 size={32} className="text-indigo-400 animate-spin mx-auto mb-4" />
                        <p className="text-textSecondary text-sm">Loading conversations...</p>
                    </div>
                ) : filtered.length > 0 ? (
                    filtered.map(conv => (
                        <ConversationCard
                            key={conv.id}
                            conversation={{
                                ...conv,
                                onDelete: handleDelete,
                                onExport: handleExport
                            }}
                        />
                    ))
                ) : (
                    <div className="text-center py-16">
                        <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
                            <MessageCircle size={28} className="text-textSecondary" />
                        </div>
                        <p className="text-textSecondary text-sm">
                            {conversations.length === 0
                                ? "No conversations yet. Start chatting on any page!"
                                : "No conversations found."
                            }
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ConversationHistory;
