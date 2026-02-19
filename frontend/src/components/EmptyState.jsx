import React from 'react';
import { Building2, ArrowRight } from 'lucide-react';

const EmptyState = ({ icon: Icon, title, description, accentColor = 'indigo', onAction, actionLabel }) => {
    const colorMap = {
        blue: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20', glow: 'shadow-blue-500/10' },
        purple: { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/20', glow: 'shadow-purple-500/10' },
        green: { bg: 'bg-green-500/10', text: 'text-green-400', border: 'border-green-500/20', glow: 'shadow-green-500/10' },
        indigo: { bg: 'bg-indigo-500/10', text: 'text-indigo-400', border: 'border-indigo-500/20', glow: 'shadow-indigo-500/10' },
    };
    const c = colorMap[accentColor] || colorMap.indigo;

    const handleAction = () => {
        if (onAction) {
            onAction();
        } else {
            window.dispatchEvent(new CustomEvent('open-context-hub'));
        }
    };

    return (
        <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
            <div className={`w-16 h-16 rounded-2xl ${c.bg} ${c.border} border flex items-center justify-center mb-6 shadow-lg ${c.glow}`}>
                <Icon size={28} className={c.text} />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
            <p className="text-sm text-textSecondary max-w-md leading-relaxed mb-6">
                {description}
            </p>
            <button
                onClick={handleAction}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm font-medium text-textSecondary hover:text-white hover:bg-white/10 transition-all"
            >
                <Building2 size={16} />
                {actionLabel || 'Set Up Company Profile'}
                <ArrowRight size={14} />
            </button>
        </div>
    );
};

export default EmptyState;
