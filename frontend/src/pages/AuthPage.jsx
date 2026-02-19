import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, User, ArrowRight, Sparkles, Eye, EyeOff, Zap } from 'lucide-react';

const AuthPage = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
    });

    const { login, signup } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            if (isLogin) {
                // Validate against stored users
                const users = JSON.parse(localStorage.getItem('marketmind_users') || '[]');
                const user = users.find(u => u.email === form.email && u.password === form.password);
                if (!user) {
                    throw new Error('Invalid email or password');
                }
                login({ name: user.name, email: user.email });
            } else {
                if (!form.name.trim()) throw new Error('Name is required');
                if (!form.email.trim()) throw new Error('Email is required');
                if (form.password.length < 6) throw new Error('Password must be at least 6 characters');
                signup({ name: form.name, email: form.email, password: form.password });
            }

            // Small delay for visual feedback
            await new Promise(r => setTimeout(r, 500));
            navigate('/dashboard');
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden">
            {/* Animated background blobs */}
            <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] animate-pulse" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[120px] animate-pulse animation-delay-2000" />
            <div className="absolute top-[30%] right-[20%] w-[300px] h-[300px] bg-blue-600/5 rounded-full blur-[100px] animate-pulse animation-delay-4000" />

            <div className="relative z-10 w-full max-w-md px-6">
                {/* Logo & Title */}
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 mb-5 shadow-2xl shadow-indigo-500/30">
                        <Zap size={30} className="text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">MarketMind</h1>
                    <p className="text-textSecondary text-sm mt-2">AI-Powered Marketing Intelligence</p>
                </div>

                {/* Auth Card */}
                <div className="apple-card p-8 hover:bg-transparent">
                    {/* Tab Switcher */}
                    <div className="flex bg-white/5 rounded-xl p-1 mb-8">
                        <button
                            onClick={() => { setIsLogin(true); setError(''); }}
                            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all duration-300
                                ${isLogin ? 'bg-white text-black shadow-lg' : 'text-textSecondary hover:text-white'}`}
                        >
                            Sign In
                        </button>
                        <button
                            onClick={() => { setIsLogin(false); setError(''); }}
                            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all duration-300
                                ${!isLogin ? 'bg-white text-black shadow-lg' : 'text-textSecondary hover:text-white'}`}
                        >
                            Sign Up
                        </button>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="mb-5 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm animate-in fade-in">
                            {error}
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Name field (signup only) */}
                        {!isLogin && (
                            <div className="relative animate-in fade-in">
                                <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-textSecondary" />
                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="Full Name"
                                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm text-white placeholder-textSecondary focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all"
                                />
                            </div>
                        )}

                        {/* Email */}
                        <div className="relative">
                            <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-textSecondary" />
                            <input
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="Email Address"
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm text-white placeholder-textSecondary focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all"
                            />
                        </div>

                        {/* Password */}
                        <div className="relative">
                            <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-textSecondary" />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                placeholder="Password"
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-11 pr-12 text-sm text-white placeholder-textSecondary focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-textSecondary hover:text-white transition-colors"
                            >
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-xl shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:scale-[1.02] transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
                        >
                            {isLoading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    {isLogin ? 'Sign In' : 'Create Account'}
                                    <ArrowRight size={16} />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="flex items-center gap-4 my-6">
                        <div className="flex-1 h-px bg-white/10" />
                        <span className="text-xs text-textSecondary">or</span>
                        <div className="flex-1 h-px bg-white/10" />
                    </div>

                    {/* Demo Login */}
                    <button
                        onClick={() => {
                            // Quick demo login
                            login({ name: 'Demo User', email: 'demo@marketmind.ai' });
                            navigate('/');
                        }}
                        className="w-full py-3 rounded-xl bg-white/5 border border-white/10 text-textSecondary text-sm font-medium flex items-center justify-center gap-2 hover:bg-white/10 hover:text-white transition-all"
                    >
                        <Sparkles size={14} />
                        Continue with Demo Account
                    </button>
                </div>

                {/* Footer */}
                <p className="text-center text-[11px] text-textSecondary/50 mt-6">
                    By continuing, you agree to MarketMind's Terms of Service
                </p>
            </div>
        </div>
    );
};

export default AuthPage;
