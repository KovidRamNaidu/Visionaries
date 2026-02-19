import React, { useState } from 'react';
import { Megaphone, MessageSquareText } from 'lucide-react';
import Campaigns from './Campaigns';
import Pitches from './Pitches';

const tabs = [
    {
        id: 'campaigns', label: 'Campaigns', icon: Megaphone,
        active: 'bg-blue-500/20 text-blue-400 shadow-lg shadow-blue-500/10'
    },
    {
        id: 'pitches', label: 'Pitches', icon: MessageSquareText,
        active: 'bg-purple-500/20 text-purple-400 shadow-lg shadow-purple-500/10'
    },
];

const Outreach = () => {
    const [activeTab, setActiveTab] = useState('campaigns');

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
                {activeTab === 'campaigns' && <Campaigns />}
                {activeTab === 'pitches' && <Pitches />}
            </div>
        </div>
    );
};

export default Outreach;
