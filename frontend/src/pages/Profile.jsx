
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SpotlightCard from '../components/SpotlightCard';
import { useAuth } from '../context/AuthContext';
import { getCompanyContext, hasCompanyContext } from '../components/ContextHub';
import {
    User, Mail, LogOut, Building2, Shield, Clock, Sparkles,
    ChevronRight, Check, AlertTriangle
} from 'lucide-react';

const API_BASE = 'http://localhost:8000';

const Profile = () => {
    const navigate = useNavigate();
    const { user, logout, updateProfile } = useAuth();
    const context = getCompanyContext();
    const hasContext = hasCompanyContext();

    const [name, setName] = useState(user?.name || '');
    const [saved, setSaved] = useState(false);
    const [stats, setStats] = useState({ total: 0, campaigns: 0, pitches: 0, leads: 0, market: 0, insights: 0 });
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

    // Fetch conversation stats
    useEffect(() => {
        const fetchStats = async () => {
            try {
                const email = user?.email || 'anonymous';
                const res = await fetch(`${API_BASE}/conversations?user_email=${encodeURIComponent(email)}`);
                if (res.ok) {
                    const convos = await res.json();
                    setStats({
                        total: convos.length,
                        campaigns: convos.filter(c => c.context === 'campaigns').length,
                        pitches: convos.filter(c => c.context === 'pitches').length,
                        leads: convos.filter(c => c.context === 'leads').length,
                        market: convos.filter(c => c.context === 'market').length,
                        insights: convos.filter(c => c.context === 'insights').length,
                    });
                }
            } catch { }
        };
        if (user) fetchStats();
    }, [user]);

    const handleSaveName = () => {
        if (name.trim() && name !== user?.name) {
            updateProfile({ name: name.trim() });
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const memberSince = (() => {
        try {
            const users = JSON.parse(localStorage.getItem('marketmind_users') || '[]');
            const u = users.find(u => u.email === user?.email);
            if (u?.createdAt) {
                return new Date(u.createdAt).toLocaleDateString('en-US', {
                    month: 'long', day: 'numeric', year: 'numeric'
                });
            }
        } catch { }
        return 'Today';
    })();

    const isDemo = user?.email === 'demo@marketmind.ai';

    return (
        <div className="space-y-8 max-w-3xl mx-auto">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white mb-2">Profile & Settings</h1>
                <p className="text-textSecondary">Manage your account and preferences.</p>
            </div>

            {/* Avatar + Info Card */}
            <SpotlightCard className="rounded-3xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl">
                <div className="p-8">
                    <div className="flex items-center gap-6">
                        {/* Avatar */}
                        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold shadow-2xl shadow-indigo-500/30 shrink-0">
                            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                        <div className="flex-1 min-w-0">
                            <h2 className="text-2xl font-bold text-white truncate">{user?.name || 'User'}</h2>
                            <p className="text-sm text-textSecondary flex items-center gap-2 mt-1">
                                <Mail size={14} />
                                {user?.email}
                            </p>
                            <div className="flex items-center gap-4 mt-3">
                                <span className="text-xs text-textSecondary flex items-center gap-1.5">
                                    <Clock size={12} />
                                    Member since {memberSince}
                                </span>
                                {isDemo && (
                                    <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                                        Demo Account
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </SpotlightCard>

            {/* Edit Name */}
            <SpotlightCard className="rounded-3xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl">
                <div className="p-6">
                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                        <User size={18} className="text-indigo-400" />
                        Display Name
                    </h3>
                    <div className="flex gap-3">
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Your name"
                            className="flex-1 bg-black/20 border border-white/10 rounded-xl py-3 px-4 text-sm text-white placeholder-textSecondary focus:outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all"
                        />
                        <button
                            onClick={handleSaveName}
                            disabled={!name.trim() || name === user?.name}
                            className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 disabled:cursor-not-allowed text-white text-sm font-medium transition-all flex items-center gap-2"
                        >
                            {saved ? <><Check size={14} /> Saved</> : 'Save'}
                        </button>
                    </div>
                </div>
            </SpotlightCard>

            {/* Company Context Status */}
            <SpotlightCard className="rounded-3xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl">
                <div className="p-6">
                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                        <Building2 size={18} className="text-blue-400" />
                        Company Profile
                    </h3>
                    {hasContext ? (
                        <div className="space-y-3">
                            <div className="flex items-center justify-between p-4 rounded-xl bg-green-500/5 border border-green-500/10">
                                <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                    <span className="text-sm text-green-300 font-medium">{context?.companyName || 'Configured'}</span>
                                </div>
                                <span className="text-xs text-textSecondary">{context?.industry || ''}</span>
                            </div>
                            <button
                                onClick={() => window.dispatchEvent(new CustomEvent('open-context-hub'))}
                                className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1"
                            >
                                Edit Profile <ChevronRight size={14} />
                            </button>
                        </div>
                    ) : (
                        <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/10">
                            <p className="text-sm text-amber-300 mb-3 flex items-center gap-2">
                                <AlertTriangle size={14} />
                                No company profile configured yet
                            </p>
                            <button
                                onClick={() => window.dispatchEvent(new CustomEvent('open-context-hub'))}
                                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-all"
                            >
                                Set Up Now
                            </button>
                        </div>
                    )}
                </div>
            </SpotlightCard>

            {/* Usage Stats */}
            <SpotlightCard className="rounded-3xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl">
                <div className="p-6">
                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                        <Sparkles size={18} className="text-yellow-400" />
                        Usage Summary
                    </h3>
                    <div className="grid grid-cols-3 gap-4">
                        <UsageStat label="Total Chats" value={stats.total} />
                        <UsageStat label="Campaigns" value={stats.campaigns} />
                        <UsageStat label="Pitches" value={stats.pitches} />
                        <UsageStat label="Lead Sessions" value={stats.leads} />
                        <UsageStat label="Market Intel" value={stats.market} />
                        <UsageStat label="Insights" value={stats.insights} />
                    </div>
                </div>
            </SpotlightCard>

            {/* AI Provider */}
            <SpotlightCard className="rounded-3xl bg-[#1c1c1e]/40 border border-white/5 backdrop-blur-xl">
                <div className="p-6">
                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                        <Shield size={18} className="text-purple-400" />
                        AI Provider
                    </h3>
                    <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5">
                        <div>
                            <p className="text-sm text-white font-medium">
                                {localStorage.getItem('marketmind_provider') === 'groq' ? 'Groq Llama 3.3 70B' : 'Google Gemini 2.5 Flash'}
                            </p>
                            <p className="text-xs text-textSecondary mt-0.5">Change your default AI model in any chat window</p>
                        </div>
                        <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
                    </div>
                </div>
            </SpotlightCard>

            {/* Danger Zone */}
            <SpotlightCard className="rounded-3xl bg-[#1c1c1e]/40 border border-red-500/10 backdrop-blur-xl">
                <div className="p-6">
                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                        <LogOut size={18} className="text-red-400" />
                        Account
                    </h3>
                    {showLogoutConfirm ? (
                        <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/5 border border-red-500/10">
                            <p className="text-sm text-red-300 flex-1">Are you sure you want to sign out?</p>
                            <button
                                onClick={handleLogout}
                                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-medium transition-all"
                            >
                                Sign Out
                            </button>
                            <button
                                onClick={() => setShowLogoutConfirm(false)}
                                className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-textSecondary text-sm font-medium transition-all"
                            >
                                Cancel
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={() => setShowLogoutConfirm(true)}
                            className="px-5 py-3 rounded-xl bg-white/5 hover:bg-red-500/10 border border-white/10 hover:border-red-500/20 text-textSecondary hover:text-red-400 text-sm font-medium transition-all"
                        >
                            Sign Out
                        </button>
                    )}
                </div>
            </SpotlightCard>
        </div>
    );
};

const UsageStat = ({ label, value }) => (
    <div className="text-center p-3 rounded-xl bg-white/[0.02] border border-white/5">
        <div className="text-2xl font-bold text-white mb-1">{value}</div>
        <div className="text-[11px] text-textSecondary">{label}</div>
    </div>
);

export default Profile;
