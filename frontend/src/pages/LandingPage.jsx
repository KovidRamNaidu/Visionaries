import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BarChart3, Target, Zap, TrendingUp, Shield, CheckCircle2, User, Mail, Lock, Eye, EyeOff, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LandingPage = () => {
    const navigate = useNavigate();
    const { isAuthenticated, login, signup } = useAuth();

    useEffect(() => {
        if (isAuthenticated) {
            navigate('/dashboard');
        }
    }, [isAuthenticated, navigate]);

    // Auth Form State
    const [isLogin, setIsLogin] = useState(true);
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [form, setForm] = useState({ name: '', email: '', password: '' });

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
                const users = JSON.parse(localStorage.getItem('marketmind_users') || '[]');
                const user = users.find(u => u.email === form.email && u.password === form.password);
                if (!user) throw new Error('Invalid email or password');
                login({ name: user.name, email: user.email });
            } else {
                if (!form.name.trim()) throw new Error('Name is required');
                if (!form.email.trim()) throw new Error('Email is required');
                if (form.password.length < 6) throw new Error('Password must be at least 6 characters');
                signup({ name: form.name, email: form.email, password: form.password });
            }
            await new Promise(r => setTimeout(r, 800)); // Success delay
            navigate('/dashboard');
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background relative overflow-x-hidden">
            {/* Background Gradients */}
            <div className="fixed inset-0 pointer-events-none">
                <div className="absolute top-[-20%] left-[-10%] w-[800px] h-[800px] bg-indigo-600/10 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute top-[40%] right-[-10%] w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[120px] animate-pulse animation-delay-4000" />
            </div>

            {/* Navigation */}
            <nav className="relative z-50 flex items-center justify-between px-6 py-6 max-w-7xl mx-auto">
                <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
                        <Zap className="text-white fill-white" size={20} />
                    </div>
                    <span className="text-xl font-bold text-white tracking-tight">MarketMind</span>
                </div>
                <div className="flex items-center gap-4">
                    {isAuthenticated && (
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="px-5 py-2.5 rounded-full bg-white text-black text-sm font-semibold hover:bg-gray-100 transition-colors shadow-lg shadow-white/10"
                        >
                            Launch App
                        </button>
                    )}
                </div>
            </nav>

            {/* Hero Section with Split Layout */}
            <header className="relative z-10 pt-12 pb-24 px-6 max-w-7xl mx-auto">
                <div className="grid lg:grid-cols-2 gap-16 items-center">
                    {/* Left: Value Prop */}
                    <div className="text-center lg:text-left">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] font-medium text-indigo-300 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700 mx-auto lg:mx-0">
                            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                            New: Multi-Model AI Intelligence
                        </div>
                        <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white tracking-tight mb-8 leading-tight animate-in fade-in slide-in-from-bottom-8 duration-1000">
                            Stop Guessing.<br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Start Growing.</span>
                        </h1>
                        <p className="text-lg text-textSecondary max-w-xl mx-auto lg:mx-0 mb-10 leading-relaxed animate-in fade-in slide-in-from-bottom-12 duration-1200 delay-200">
                            MarketMind uses advanced AI to analyze your market, perfect your pitch, and score your leads — turning data into a direct revenue engine.
                        </p>
                        <div className="hidden lg:flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-16 duration-1000 delay-300">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-indigo-400">
                                    <Target size={20} />
                                </div>
                                <span className="text-textSecondary">Precision Ad Targeting</span>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-purple-400">
                                    <Zap size={20} />
                                </div>
                                <span className="text-textSecondary">Instant Sales Pitch Generation</span>
                            </div>
                        </div>
                    </div>

                    {/* Right: Auth Card */}
                    <div className="relative animate-in fade-in slide-in-from-right duration-1000">
                        <div className="apple-card p-8 bg-[#1c1c1e]/80 backdrop-blur-xl border border-white/10 shadow-2xl shadow-indigo-500/10">
                            {!isAuthenticated ? (
                                <>
                                    <div className="text-center mb-6">
                                        <h3 className="text-xl font-bold text-white">{isLogin ? 'Welcome Back' : 'Create Your Account'}</h3>
                                        <p className="text-sm text-textSecondary mt-1">
                                            {isLogin ? 'Sign in to optimize your revenue' : 'Start your 14-day free trial'}
                                        </p>
                                    </div>

                                    {/* Tabs */}
                                    <div className="flex bg-black/20 rounded-lg p-1 mb-6">
                                        <button onClick={() => setIsLogin(true)} className={`flex-1 py-2 rounded-md text-xs font-medium transition-all ${isLogin ? 'bg-white/10 text-white' : 'text-textSecondary hover:text-white'}`}>Sign In</button>
                                        <button onClick={() => setIsLogin(false)} className={`flex-1 py-2 rounded-md text-xs font-medium transition-all ${!isLogin ? 'bg-white/10 text-white' : 'text-textSecondary hover:text-white'}`}>Sign Up</button>
                                    </div>

                                    {error && <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">{error}</div>}

                                    <form onSubmit={handleSubmit} className="space-y-4">
                                        {!isLogin && (
                                            <div className="relative">
                                                <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-textSecondary" />
                                                <input name="name" value={form.name} onChange={handleChange} placeholder="Full Name" className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-sm text-white focus:ring-1 focus:ring-indigo-500/50" />
                                            </div>
                                        )}
                                        <div className="relative">
                                            <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-textSecondary" />
                                            <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="Email" required className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-sm text-white focus:ring-1 focus:ring-indigo-500/50" />
                                        </div>
                                        <div className="relative">
                                            <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-textSecondary" />
                                            <input type={showPassword ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange} placeholder="Password" required className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-11 pr-10 text-sm text-white focus:ring-1 focus:ring-indigo-500/50" />
                                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-textSecondary hover:text-white">{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                                        </div>

                                        <button type="submit" disabled={isLoading} className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2">
                                            {isLoading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : (isLogin ? 'Sign In' : 'Get Started Now')}
                                        </button>
                                    </form>

                                    <div className="relative my-6 text-center">
                                        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10"></div></div>
                                        <span className="relative px-2 bg-[#1c1c1e] text-[10px] text-textSecondary uppercase">Or continue with</span>
                                    </div>

                                    <button onClick={() => { login({ name: 'Demo User', email: 'demo@marketmind.ai' }); navigate('/dashboard'); }} className="w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-sm font-medium transition-all flex items-center justify-center gap-2">
                                        <Sparkles size={14} className="text-amber-400" /> Demo Account
                                    </button>
                                </>
                            ) : (
                                <div className="text-center py-12">
                                    <div className="w-16 h-16 mx-auto rounded-full bg-green-500/20 flex items-center justify-center mb-4">
                                        <CheckCircle2 size={32} className="text-green-400" />
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-2">You're Logged In!</h3>
                                    <p className="text-textSecondary mb-8">Welcome back, {window.localStorage.getItem('marketmind_auth') ? JSON.parse(window.localStorage.getItem('marketmind_auth')).name : 'User'}</p>
                                    <button onClick={() => navigate('/dashboard')} className="w-full py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:scale-105 transition-all shadow-lg shadow-indigo-500/25">
                                        Launch Dashboard <ArrowRight className="inline ml-1" size={16} />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* Value Props Grid */}
            <section className="relative z-10 px-6 max-w-7xl mx-auto mb-32">
                <div className="grid md:grid-cols-3 gap-6">
                    <FeatureCard icon={<Target className="text-blue-400" size={24} />} title="Precision Targeting" desc="Identify your perfect customer profile with AI analysis. Eliminate wasted ad spend by targeting only high-intent segments." stat="+40% Ad ROI" />
                    <FeatureCard icon={<Zap className="text-amber-400" size={24} />} title="Hyper-Personalized Pitches" desc="Generate sales scripts and emails that resonate with specific buyer psychology." stat="2x Conversion Rate" />
                    <FeatureCard icon={<BarChart3 className="text-emerald-400" size={24} />} title="Intelligent Lead Scoring" desc="Stop chasing bad leads. Our AI ranks every prospect from 0-100 so your sales team focuses only on revenue." stat="30h Saved/Week" />
                </div>
            </section>

            {/* How It Works */}
            <section className="relative z-10 px-6 max-w-5xl mx-auto mb-32">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">How It Works</h2>
                    <p className="text-textSecondary text-lg max-w-2xl mx-auto">Three simple steps to turn AI into your most productive team member.</p>
                </div>
                <div className="grid md:grid-cols-3 gap-8 relative">
                    {/* Connector line (desktop only) */}
                    <div className="hidden md:block absolute top-14 left-[16.7%] right-[16.7%] h-px bg-gradient-to-r from-indigo-500/30 via-purple-500/30 to-emerald-500/30" />

                    <HowItWorksStep
                        number="1"
                        color="indigo"
                        title="Set Up Your Profile"
                        desc="Tell us about your company, industry, products, and target audience in the Context Hub. This takes about 30 seconds."
                    />
                    <HowItWorksStep
                        number="2"
                        color="purple"
                        title="Ask the AI Anything"
                        desc="Generate campaigns, draft sales pitches, score leads, or analyze competitors — all with your business context baked in."
                    />
                    <HowItWorksStep
                        number="3"
                        color="emerald"
                        title="Close More Deals"
                        desc="Use AI-generated insights to make smarter decisions, reach the right prospects, and accelerate your revenue pipeline."
                    />
                </div>
            </section>

            {/* Revenue Impact Section */}
            <section className="relative z-10 py-24 bg-white/[0.02] border-y border-white/5">
                <div className="px-6 max-w-7xl mx-auto">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                        <div className="space-y-8">
                            <h2 className="text-3xl md:text-4xl font-bold text-white">How We Impact Your Bottom Line</h2>
                            <p className="text-textSecondary text-lg">Revenue isn't magic; it's a formula. MarketMind optimizes every variable in your sales funnel using enterprise-grade AI.</p>
                            <div className="space-y-6">
                                <ImpactItem title="Campaign Efficiency" desc="AI generates 50+ variations of ad copy in seconds, finding the winning message faster." />
                                <ImpactItem title="Deal & Pipeline Velocity" desc="Instant objection handling scripts help reps overcome blockers in real-time." />
                                <ImpactItem title="Strategic Market Intel" desc="Real-time competitor analysis ensures your pricing and positioning are always winning." />
                            </div>
                        </div>
                        {/* Visual graphic */}
                        <div className="relative">
                            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 blur-3xl rounded-full" />
                            <div className="relative apple-card p-8 border border-white/10 bg-[#1c1c1e]/80">
                                <div className="flex items-center justify-between mb-8">
                                    <h3 className="text-white font-semibold">Revenue Projection</h3>
                                    <div className="flex gap-2"><div className="w-3 h-3 rounded-full bg-red-500" /><div className="w-3 h-3 rounded-full bg-yellow-500" /><div className="w-3 h-3 rounded-full bg-green-500" /></div>
                                </div>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between text-sm"><span className="text-textSecondary">Before AI</span><span className="text-white font-mono">$12,450</span></div>
                                    <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden"><div className="h-full w-[40%] bg-white/30" /></div>
                                    <div className="pt-4 flex items-center justify-between text-sm"><span className="text-indigo-300 font-medium flex items-center gap-2"><TrendingUp size={14} /> With MarketMind</span><span className="text-indigo-300 font-mono font-bold">$38,900</span></div>
                                    <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden"><div className="h-full w-[85%] bg-gradient-to-r from-indigo-500 to-purple-500 animate-pulse" /></div>
                                </div>
                                <div className="mt-8 pt-6 border-t border-white/10 text-center">
                                    <p className="text-xs text-textSecondary uppercase tracking-wider mb-1">Projected Growth</p>
                                    <p className="text-3xl font-bold text-white">+212%</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <footer className="relative z-10 border-t border-white/5 py-12 px-6">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg bg-white/10 flex items-center justify-center"><Zap className="text-white fill-white" size={12} /></div>
                        <span className="text-sm font-bold text-white">MarketMind</span>
                    </div>
                    <div className="text-xs text-textSecondary">© 2024 MarketMind AI Inc. All rights reserved.</div>
                </div>
            </footer>
        </div>
    );
};

const FeatureCard = ({ icon, title, desc, stat }) => (
    <div className="apple-card p-6 group hover:-translate-y-1 hover:bg-white/[0.07]">
        <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">{icon}</div>
        <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
        <p className="text-textSecondary text-sm leading-relaxed mb-6">{desc}</p>
        <div className="pt-6 border-t border-white/5"><div className="text-xs text-textSecondary uppercase tracking-wider mb-1">Impact</div><div className="text-lg font-bold text-indigo-300">{stat}</div></div>
    </div>
);

const ImpactItem = ({ title, desc }) => (
    <div className="flex gap-4">
        <div className="mt-1"><CheckCircle2 className="text-indigo-500" size={20} /></div>
        <div><h4 className="text-white font-semibold mb-1">{title}</h4><p className="text-sm text-textSecondary leading-relaxed">{desc}</p></div>
    </div>
);

const HowItWorksStep = ({ number, color, title, desc }) => {
    const colorMap = {
        indigo: { bg: 'bg-indigo-500', ring: 'ring-indigo-500/20', text: 'text-indigo-400' },
        purple: { bg: 'bg-purple-500', ring: 'ring-purple-500/20', text: 'text-purple-400' },
        emerald: { bg: 'bg-emerald-500', ring: 'ring-emerald-500/20', text: 'text-emerald-400' },
    };
    const c = colorMap[color] || colorMap.indigo;
    return (
        <div className="relative flex flex-col items-center text-center">
            <div className={`w-14 h-14 rounded-2xl ${c.bg} flex items-center justify-center text-white text-xl font-bold mb-5 ring-4 ${c.ring} shadow-lg relative z-10`}>
                {number}
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
            <p className="text-sm text-textSecondary leading-relaxed max-w-xs">{desc}</p>
        </div>
    );
};

export default LandingPage;
