import React, { useState } from 'react';
import { LineChart, DollarSign, MessageCircleHeart } from 'lucide-react';
import Insights from './Insights';
import Revenue from './Revenue';
import Feedback from './Feedback';

const tabs = [
    {
        id: 'insights', label: 'Insights', icon: LineChart,
        active: 'bg-blue-500/20 text-blue-400 shadow-lg shadow-blue-500/10'
    },
    {
        id: 'revenue', label: 'Revenue', icon: DollarSign,
        active: 'bg-green-500/20 text-green-400 shadow-lg shadow-green-500/10'
    },
    {
        id: 'feedback', label: 'Feedback', icon: MessageCircleHeart,
        active: 'bg-amber-500/20 text-amber-400 shadow-lg shadow-amber-500/10'
    },
];

const Analytics = () => {
    const [activeTab, setActiveTab] = useState('insights');

    return (
        <div className="space-y-6">
            {/* Tab Bar */}
            <div className="flex gap-1 p-1 bg-white/5 rounded-xl w-fit border border-white/10">
                {tabs.map(({ id, label, icon: Icon, active }) => (
                    <button
                        key={id}
                        onClick={() => setActiveTab(id)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${activeTab === id
                                ? active
                                : 'text-gray-400 hover:text-white hover:bg-white/5'
                            }`}
                    >
                        <Icon size={16} />
                        {label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div>
                {activeTab === 'insights' && <Insights />}
                {activeTab === 'revenue' && <Revenue />}
                {activeTab === 'feedback' && <Feedback />}
            </div>
        </div>
    );
};

export default Analytics;
