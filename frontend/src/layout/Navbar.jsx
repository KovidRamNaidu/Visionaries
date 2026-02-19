import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Search,
    Send,
    BarChart3,
    Clock,
    Building2
} from 'lucide-react';
import ContextHub, { getCompanyContext } from '../components/ContextHub';
import { useAuth } from '../context/AuthContext';

const NavItem = ({ to, label }) => (
    <NavLink
        to={to}
        className={({ isActive }) => `
      nav-pill
      ${isActive ? 'nav-pill-active' : 'nav-pill-inactive'}
    `}
    >
        <span>{label}</span>
    </NavLink>
);

const Navbar = () => {
    const [showContextHub, setShowContextHub] = useState(false);
    const hasContext = !!getCompanyContext();
    const { user } = useAuth();

    // Listen for custom event to open Context Hub from Dashboard
    useEffect(() => {
        const handler = () => setShowContextHub(true);
        window.addEventListener('open-context-hub', handler);
        return () => window.removeEventListener('open-context-hub', handler);
    }, []);

    return (
        <>
            <div className="fixed top-6 left-0 right-0 z-50 flex justify-center">
                <nav className="apple-glass rounded-full px-2 py-2 flex items-center gap-1">

                    <NavItem to="/dashboard" label="Overview" />

                    <div className="w-px h-4 bg-white/10 mx-2" />

                    <NavItem to="/research" label="Research" />
                    <NavItem to="/outreach" label="Outreach" />
                    <NavItem to="/analytics" label="Analytics" />

                    <div className="w-px h-4 bg-white/10 mx-2" />

                    <NavItem to="/history" label="History" />

                    {/* Context Hub Button */}
                    <button
                        onClick={() => setShowContextHub(true)}
                        className={`ml-2 w-10 h-10 rounded-full flex items-center justify-center border transition-all duration-200 group relative
                            ${hasContext
                                ? 'bg-indigo-600/20 border-indigo-500/30 hover:bg-indigo-600/40'
                                : 'bg-gradient-to-b from-gray-700 to-gray-900 border-white/10 hover:bg-white/10 hover:border-white/20'
                            }`}
                        title="Context Hub — Your company info"
                    >
                        <Building2 size={18} className={hasContext ? 'text-indigo-400' : 'text-white'} />
                        {hasContext && (
                            <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-500 border-2 border-[#0a0a0a]" />
                        )}
                    </button>

                    {/* Profile Avatar */}
                    <NavLink
                        to="/profile"
                        className={({ isActive }) =>
                            `w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-200 border ${isActive
                                ? 'bg-gradient-to-br from-indigo-500 to-purple-600 border-indigo-500/50 shadow-lg shadow-indigo-500/25 text-white'
                                : 'bg-gradient-to-br from-gray-700 to-gray-800 border-white/10 hover:border-white/20 text-white/70 hover:text-white'
                            }`
                        }
                        title="Profile & Settings"
                    >
                        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </NavLink>
                </nav>
            </div>

            <ContextHub isOpen={showContextHub} onClose={() => setShowContextHub(false)} />
        </>
    );
};

export default Navbar;
