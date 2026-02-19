import React, { useState, useEffect, useRef } from 'react';
import { X, Building2, Package, Target, Briefcase, Save, CheckCircle, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const STORAGE_PREFIX = 'marketmind_context_';

const demoContext = {
    companyName: 'NexGen Interactive',
    industry: 'Gaming & Interactive Entertainment',
    productDescription: 'We develop immersive multiplayer gaming experiences across PC, console, and mobile platforms. Our flagship titles include competitive esports games and story-driven RPGs. We also offer a cloud gaming subscription service with 200+ titles.',
    targetAudience: 'Gamers aged 16-35, esports enthusiasts, indie game communities, and gaming content creators/streamers',
    uniqueValue: 'Cross-platform play with zero latency matchmaking, AI-powered dynamic difficulty adjustment, and a creator-first modding ecosystem that lets players build and monetize custom content.',
};

const emptyContext = {
    companyName: '',
    industry: '',
    productDescription: '',
    targetAudience: '',
    uniqueValue: '',
};

// Helper: get the storage key for the current user
function getUserStorageKey() {
    try {
        const auth = localStorage.getItem('marketmind_auth');
        if (auth) {
            const user = JSON.parse(auth);
            return STORAGE_PREFIX + (user.email || 'guest');
        }
    } catch { }
    return STORAGE_PREFIX + 'guest';
}

// Helper: check if current user is demo
function isDemoUser() {
    try {
        const auth = localStorage.getItem('marketmind_auth');
        if (auth) {
            const user = JSON.parse(auth);
            return user.email === 'demo@marketmind.ai';
        }
    } catch { }
    return false;
}

export function getCompanyContext() {
    try {
        const key = getUserStorageKey();
        const stored = localStorage.getItem(key);
        if (stored) return JSON.parse(stored);

        // If demo user and no stored context, auto-populate demo defaults
        if (isDemoUser()) {
            localStorage.setItem(key, JSON.stringify(demoContext));
            return demoContext;
        }
    } catch { }
    return null;
}

export function hasCompanyContext() {
    const ctx = getCompanyContext();
    if (!ctx) return false;
    return Object.values(ctx).some(v => v && v.trim() !== '');
}

export function formatContextForAI(ctx) {
    if (!ctx) return null;
    const parts = [];
    if (ctx.companyName) parts.push(`Company: ${ctx.companyName}`);
    if (ctx.industry) parts.push(`Industry: ${ctx.industry}`);
    if (ctx.productDescription) parts.push(`Product/Service: ${ctx.productDescription}`);
    if (ctx.targetAudience) parts.push(`Target Audience: ${ctx.targetAudience}`);
    if (ctx.uniqueValue) parts.push(`Unique Value Proposition: ${ctx.uniqueValue}`);
    return parts.length > 0 ? parts.join('. ') : null;
}

const ContextHub = ({ isOpen, onClose }) => {
    const { user, logout } = useAuth();
    const isDemo = user?.email === 'demo@marketmind.ai';
    const [form, setForm] = useState(isDemo ? demoContext : emptyContext);
    const [saved, setSaved] = useState(false);
    const panelRef = useRef(null);

    useEffect(() => {
        const stored = getCompanyContext();
        if (stored) {
            setForm(stored);
        } else {
            setForm(isDemo ? demoContext : emptyContext);
        }
    }, [isOpen, isDemo]);

    // Close on outside click
    useEffect(() => {
        if (!isOpen) return;
        const handleClick = (e) => {
            if (panelRef.current && !panelRef.current.contains(e.target)) {
                onClose();
            }
        };
        const timer = setTimeout(() => {
            document.addEventListener('mousedown', handleClick);
        }, 100);
        return () => {
            clearTimeout(timer);
            document.removeEventListener('mousedown', handleClick);
        };
    }, [isOpen, onClose]);

    // Close on Escape
    useEffect(() => {
        if (!isOpen) return;
        const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);
    }, [isOpen, onClose]);

    const handleSave = () => {
        const key = getUserStorageKey();
        localStorage.setItem(key, JSON.stringify(form));
        // Dispatch event so Dashboard and other components auto-refresh
        window.dispatchEvent(new CustomEvent('context-updated'));
        setSaved(true);
        setTimeout(() => {
            setSaved(false);
            onClose();
        }, 1200);
    };

    const handleChange = (field, value) => {
        setForm(prev => ({ ...prev, [field]: value }));
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex justify-end">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

            {/* Panel */}
            <div
                ref={panelRef}
                className="relative w-full max-w-md bg-[#0a0a0a]/95 border-l border-white/10 backdrop-blur-2xl shadow-2xl shadow-black/50 overflow-y-auto animate-in slide-in-from-right duration-300"
            >
                {/* Header */}
                <div className="sticky top-0 z-10 bg-[#0a0a0a]/90 backdrop-blur-xl border-b border-white/5 px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                            <Building2 size={18} className="text-indigo-400" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-white">Context Hub</h2>
                            <p className="text-[11px] text-textSecondary">Your company info is sent with every AI request</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors text-textSecondary hover:text-white"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Form */}
                <div className="p-6 space-y-5">
                    <Field
                        icon={<Building2 size={16} />}
                        label="Company Name"
                        placeholder="e.g. Acme Corp"
                        value={form.companyName}
                        onChange={(v) => handleChange('companyName', v)}
                    />
                    <Field
                        icon={<Briefcase size={16} />}
                        label="Industry"
                        placeholder="e.g. B2B SaaS, E-commerce, HealthTech"
                        value={form.industry}
                        onChange={(v) => handleChange('industry', v)}
                    />
                    <FieldTextarea
                        icon={<Package size={16} />}
                        label="Product / Service Description"
                        placeholder="Describe what you sell, key features, pricing model..."
                        value={form.productDescription}
                        onChange={(v) => handleChange('productDescription', v)}
                    />
                    <Field
                        icon={<Target size={16} />}
                        label="Target Audience"
                        placeholder="e.g. Mid-market CTOs, small business owners"
                        value={form.targetAudience}
                        onChange={(v) => handleChange('targetAudience', v)}
                    />
                    <FieldTextarea
                        icon={<Target size={16} />}
                        label="Unique Value Proposition"
                        placeholder="What makes you different from competitors?"
                        value={form.uniqueValue}
                        onChange={(v) => handleChange('uniqueValue', v)}
                    />

                    {/* Save Button */}
                    <button
                        onClick={handleSave}
                        disabled={saved}
                        className={`w-full py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-300
                            ${saved
                                ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40'
                            }`}
                    >
                        {saved ? (
                            <><CheckCircle size={16} /> Saved!</>
                        ) : (
                            <><Save size={16} /> Save Context</>
                        )}
                    </button>

                    <p className="text-[11px] text-textSecondary text-center leading-relaxed">
                        This info is stored locally and included in every AI conversation so the assistant understands your business without asking.
                    </p>

                    {/* User Profile / Logout */}
                    <div className="pt-6 mt-6 border-t border-white/10">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-sm font-bold text-white shadow-lg shadow-indigo-500/20">
                                    {user?.name?.[0]?.toUpperCase() || 'U'}
                                </div>
                                <div>
                                    <h3 className="text-sm font-medium text-white">{user?.name || 'Guest User'}</h3>
                                    <p className="text-[11px] text-textSecondary">{user?.email}</p>
                                </div>
                            </div>
                            <button
                                onClick={logout}
                                className="p-2.5 rounded-lg bg-white/5 border border-white/5 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20 text-textSecondary transition-all group"
                                title="Sign Out"
                            >
                                <LogOut size={18} className="group-hover:scale-110 transition-transform" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const Field = ({ icon, label, placeholder, value, onChange }) => (
    <div>
        <label className="flex items-center gap-2 text-xs font-medium text-textSecondary mb-2">
            <span className="text-indigo-400">{icon}</span>
            {label}
        </label>
        <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-textSecondary/50 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 focus:border-indigo-500/30 transition-all"
        />
    </div>
);

const FieldTextarea = ({ icon, label, placeholder, value, onChange }) => (
    <div>
        <label className="flex items-center gap-2 text-xs font-medium text-textSecondary mb-2">
            <span className="text-indigo-400">{icon}</span>
            {label}
        </label>
        <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            rows={3}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-textSecondary/50 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 focus:border-indigo-500/30 transition-all resize-none"
        />
    </div>
);

export default ContextHub;
