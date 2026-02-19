import React, { useState } from 'react';
import { Globe, Users, Route } from 'lucide-react';
import Market from './Market';
import Leads from './Leads';
import Journey from './Journey';

const tabs = [
    {
        id: 'market', label: 'Market Intel', icon: Globe,
        active: 'bg-blue-500/20 text-blue-400 shadow-lg shadow-blue-500/10'
    },
    {
        id: 'leads', label: 'Lead Scoring', icon: Users,
        active: 'bg-green-500/20 text-green-400 shadow-lg shadow-green-500/10'
    },
    {
        id: 'journey', label: 'Customer Journey', icon: Route,
        active: 'bg-purple-500/20 text-purple-400 shadow-lg shadow-purple-500/10'
    },
];

const Research = () => {
    const [activeTab, setActiveTab] = useState('market');

    // Simple Error Boundary Component for tabs
    const TabErrorBoundary = ({ children }) => {
        try {
            return children;
        } catch (e) {
            return <div className="text-red-400 p-4">Error loading tab content.</div>;
        }
    };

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
            <div className="min-h-[400px]">
                {activeTab === 'market' && <Market />}
                {activeTab === 'leads' && <Leads />}
                {activeTab === 'journey' && <Journey />}
            </div>
        </div>
    );
};

export default Research;
