
import React from 'react';
import { X } from 'lucide-react';

const DetailedListModal = ({ isOpen, onClose, title, items, renderItem, accentColor = 'blue' }) => {
    if (!isOpen) return null;

    const colorMap = {
        blue: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/30' },
        green: { bg: 'bg-green-500/10', text: 'text-green-400', border: 'border-green-500/30' },
        purple: { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/30' },
        orange: { bg: 'bg-orange-500/10', text: 'text-orange-400', border: 'border-orange-500/30' },
    };

    const colors = colorMap[accentColor] || colorMap.blue;

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
            onClick={onClose}
        >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

            {/* Modal */}
            <div
                className="relative w-full max-w-lg max-h-[70vh] rounded-3xl bg-[#111113]/95 border border-white/10 backdrop-blur-2xl shadow-2xl shadow-black/50 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-6 pb-4 border-b border-white/5">
                    <div>
                        <h2 className="text-xl font-bold text-white">{title}</h2>
                        <p className="text-xs text-textSecondary mt-1">{items.length} items</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-xl bg-white/5 text-textSecondary hover:text-white hover:bg-white/10 transition-all"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                    {items.map((item, index) => (
                        <div
                            key={item.id || index}
                            className="p-4 rounded-2xl bg-white/5 border border-white/5 transition-all duration-200 cursor-default group hover:bg-white/[0.08] hover:border-white/10"
                        >
                            {renderItem ? renderItem(item, index, colors) : (
                                <div>
                                    <div className="font-medium text-white group-hover:text-white/90">{item.title || item.name}</div>
                                    {item.subtitle && <div className="text-xs text-textSecondary mt-1">{item.subtitle}</div>}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default DetailedListModal;
