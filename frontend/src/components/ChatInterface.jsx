
import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, Loader2, RotateCcw, AlertTriangle, ChevronDown, Copy, Check, Paperclip, X, FileText } from 'lucide-react';
import { formatContextForAI, getCompanyContext } from './ContextHub';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

const ChatMessage = ({ message, isAi }) => {
    const { toast } = useToast();
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(message);
        setCopied(true);
        toast.success("Copied to clipboard");
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className={`flex gap-4 ${isAi ? '' : 'flex-row-reverse'} group`}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 
          ${isAi ? 'bg-indigo-500/10 text-indigo-400' : 'bg-zinc-700/50 text-white'}`}>
                {isAi ? <Bot size={20} /> : <User size={20} />}
            </div>
            <div className={`flex flex-col max-w-[80%] ${isAi ? '' : 'items-end'}`}>
                <div className={`px-5 py-3 rounded-2xl text-sm leading-relaxed backdrop-blur-md border border-white/5 relative
            ${isAi
                        ? 'bg-[#1c1c1e]/60 text-textPrimary rounded-tl-sm'
                        : 'bg-indigo-600/80 text-white rounded-tr-sm shadow-lg shadow-indigo-500/20'}`}>
                    {isAi ? (
                        <div className="chat-markdown">
                            <ReactMarkdown
                                components={{
                                    code({ node, inline, className, children, ...props }) {
                                        const match = /language-(\w+)/.exec(className || '');
                                        return !inline && match ? (
                                            <SyntaxHighlighter
                                                style={vscDarkPlus}
                                                language={match[1]}
                                                PreTag="div"
                                                {...props}
                                            >
                                                {String(children).replace(/\n$/, '')}
                                            </SyntaxHighlighter>
                                        ) : (
                                            <code className={className} {...props}>
                                                {children}
                                            </code>
                                        );
                                    }
                                }}
                            >
                                {message}
                            </ReactMarkdown>
                        </div>
                    ) : (
                        <span className="whitespace-pre-line">{message}</span>
                    )}

                    {isAi && (
                        <button
                            onClick={handleCopy}
                            className="absolute -bottom-6 left-0 opacity-0 group-hover:opacity-100 transition-opacity p-1 text-textSecondary hover:text-white"
                            title="Copy response"
                        >
                            {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
                        </button>
                    )}
                </div>
                <span className="text-[10px] text-textSecondary mt-1 px-1">
                    {isAi ? 'AI • Just now' : 'You • Just now'}
                </span>
            </div>
        </div>
    );
};

const StarterPrompts = ({ context, onSelect }) => {
    const prompts = {
        campaigns: [
            "Create a Q3 launch strategy",
            "Draft a 5-email nurturing sequence",
            "Suggest 3 creative campaign angles",
            "Plan a social media content calendar"
        ],
        pitches: [
            "Draft a cold outreach email",
            "Create an elevator pitch for investors",
            "Write a follow-up for a warm lead",
            "Generate objection handling scripts"
        ],
        leads: [
            "Analyze these leads for quality",
            "Draft qualification questions",
            "Suggest a scoring model",
            "Create a re-engagement message"
        ],
        market: [
            "Analyze current market trends",
            "Identify competitor weaknesses",
            "Create a SWOT analysis",
            "Find untapped customer segments"
        ],
        insights: [
            "Summarize key performance metrics",
            "Identify growth opportunities",
            "Explain the drop in conversion",
            "Suggest optimization strategies"
        ],
        default: [
            "How can you help me today?",
            "What can you do?",
            "Help me write a marketing plan",
            "Analyze my business context"
        ]
    };

    const currentPrompts = prompts[context] || prompts.default;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 px-2">
            {currentPrompts.map((prompt, idx) => (
                <button
                    key={idx}
                    onClick={() => onSelect(prompt)}
                    className="text-left p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-indigo-500/30 transition-all text-xs text-textSecondary hover:text-white group"
                >
                    <span className="group-hover:text-indigo-300 transition-colors">→</span> {prompt}
                </button>
            ))}
        </div>
    );
};

const TypingIndicator = () => (
    <div className="flex gap-4">
        <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-indigo-500/10 text-indigo-400">
            <Bot size={20} />
        </div>
        <div className="px-5 py-4 rounded-2xl bg-[#1c1c1e]/60 border border-white/5 rounded-tl-sm flex items-center gap-2">
            <Loader2 size={16} className="text-indigo-400 animate-spin" />
            <span className="text-sm text-textSecondary">Thinking...</span>
        </div>
    </div>
);

const API_BASE = 'http://localhost:8000';

const ChatInterface = ({ initialMessage = "Hello! How can I help you today?", context = "default", fileContext = null, onGenerate = null }) => {
    const { user } = useAuth();
    const userEmail = user?.email || 'anonymous';
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState([
        { id: 1, text: initialMessage, isAi: true }
    ]);
    const [isLoading, setIsLoading] = useState(false);
    const [rateLimited, setRateLimited] = useState(false);
    const [rateLimitCountdown, setRateLimitCountdown] = useState(0);
    const [provider, setProvider] = useState(() => localStorage.getItem('marketmind_provider') || 'groq');
    const messagesEndRef = useRef(null);
    const abortControllerRef = useRef(null);
    const countdownRef = useRef(null);
    const conversationIdRef = useRef(null); // Track session ID for this mount

    // File upload state
    const fileInputRef = useRef(null);
    const [activeFileContext, setActiveFileContext] = useState(null);
    const [isUploading, setIsUploading] = useState(false);

    // Auto-scroll to bottom when new messages arrive (within chat only, not page)
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, [messages, isLoading]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
            if (countdownRef.current) {
                clearInterval(countdownRef.current);
            }
        };
    }, []);

    // Use ref to access latest messages in cleanup without triggering re-run
    const messagesRef = useRef(messages);
    useEffect(() => {
        messagesRef.current = messages;
    }, [messages]);

    // Save conversation ONLY when component unmounts
    useEffect(() => {
        // Reset convo ID if context changes (new session)
        conversationIdRef.current = null;

        return () => {
            const currentMessages = messagesRef.current;
            const userMessages = currentMessages.filter(m => !m.isAi);
            if (userMessages.length > 0) {
                const chatMessages = currentMessages
                    .filter(m => m.id !== 1)
                    .map(m => ({
                        role: m.isAi ? 'model' : 'user',
                        text: m.text
                    }));

                fetch(`${API_BASE}/chat/save`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        context,
                        messages: chatMessages,
                        user_email: userEmail,
                        conversation_id: conversationIdRef.current
                    }),
                }).catch(() => { });
            }
        };
    }, [context, userEmail]); // Run only on mount/unmount (or context/user change)


    // Rate limit countdown timer
    const startRateLimitCooldown = (seconds = 60) => {
        setRateLimited(true);
        setRateLimitCountdown(seconds);
        if (countdownRef.current) clearInterval(countdownRef.current);
        countdownRef.current = setInterval(() => {
            setRateLimitCountdown(prev => {
                if (prev <= 1) {
                    clearInterval(countdownRef.current);
                    countdownRef.current = null;
                    setRateLimited(false);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    };

    const handleFileUpload = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        if (file.type !== 'application/pdf') {
            alert('Only PDF files are supported currently.');
            return;
        }

        setIsUploading(true);
        const formData = new FormData();
        formData.append('files', file);

        try {
            const response = await fetch(`${API_BASE}/upload/pdf`, {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) throw new Error('Upload failed');

            const data = await response.json();
            const result = data[0]; // We only uploaded one file

            setActiveFileContext({
                filename: result.filename,
                content: result.text_content,
                summary: result.message
            });

            // Add a system message about the upload
            setMessages(prev => [...prev, {
                id: Date.now(),
                text: `📄 Uploaded ${result.filename}. I can now answer questions about it.`,
                isAi: true
            }]);

        } catch (error) {
            console.error('Upload error details:', error);
            const errorMsg = error.message || 'Unknown error';
            alert(`Failed to upload file: ${errorMsg}`);
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const startNewConversation = () => {
        // Save current convo if there are user messages
        const userMessages = messages.filter(m => !m.isAi);
        if (userMessages.length > 0) {
            const chatMessages = messages
                .filter(m => m.id !== 1)
                .map(m => ({ role: m.isAi ? 'model' : 'user', text: m.text }));
            fetch(`${API_BASE}/chat/save`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    context,
                    messages: chatMessages,
                    user_email: userEmail,
                    conversation_id: conversationIdRef.current
                }),
            }).catch(() => { });
        }
        // Reset
        conversationIdRef.current = null;
        setMessages([{ id: Date.now(), text: initialMessage, isAi: true }]);
        setInput('');
    };

    const handleSend = async () => {
        if (!input.trim() || isLoading || rateLimited) return;

        const userMessage = input.trim();
        setMessages(prev => [...prev, { id: Date.now(), text: userMessage, isAi: false }]);
        setInput('');
        setIsLoading(true);

        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }
        abortControllerRef.current = new AbortController();

        try {
            const history = messages
                .filter(m => m.id !== 1)
                .map(m => ({
                    role: m.isAi ? 'model' : 'user',
                    text: m.text
                }));

            // Get company context from localStorage
            const companyContext = formatContextForAI(getCompanyContext());

            const response = await fetch(`${API_BASE}/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                signal: abortControllerRef.current.signal,
                body: JSON.stringify({
                    message: userMessage,
                    context,
                    history,
                    file_context: activeFileContext ? `File: ${activeFileContext.filename}\nContent:\n${activeFileContext.content}` : fileContext,
                    company_context: companyContext,
                    provider,
                }),
            });

            if (response.status === 429) {
                startRateLimitCooldown(60);
                setMessages(prev => [...prev, {
                    id: Date.now() + 1,
                    text: "⚠️ API rate limit reached. Please wait a moment before sending more messages. The input will unlock automatically.",
                    isAi: true
                }]);
                return;
            }

            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }

            const data = await response.json();

            // If this is the NEW first message, save to get an ID
            if (!conversationIdRef.current) {
                const currentHistory = [...history, { role: 'user', text: userMessage }, { role: 'model', text: data.response }];
                fetch(`${API_BASE}/chat/save`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        context,
                        messages: currentHistory,
                        user_email: userEmail,
                        // No ID yet
                    }),
                })
                    .then(res => res.json())
                    .then(savedData => {
                        if (savedData.id) {
                            conversationIdRef.current = savedData.id;
                        }
                    })
                    .catch(() => { });
            }

            setMessages(prev => [...prev, {
                id: Date.now() + 1,
                text: data.response,
                isAi: true
            }]);
        } catch (error) {
            if (error.name === 'AbortError') return;

            // Check if it's a rate limit from Gemini passed through
            const errorMsg = error.message || '';
            if (errorMsg.includes('429') || errorMsg.toLowerCase().includes('rate')) {
                startRateLimitCooldown(60);
                setMessages(prev => [...prev, {
                    id: Date.now() + 1,
                    text: "⚠️ API rate limit reached. Please wait a moment before sending more messages.",
                    isAi: true
                }]);
            } else {
                setMessages(prev => [...prev, {
                    id: Date.now() + 1,
                    text: "Sorry, I encountered an error. Please try again.",
                    isAi: true
                }]);
            }
            console.error('Chat error:', error);
        } finally {
            setIsLoading(false);
            abortControllerRef.current = null;
        }
    };

    const isDisabled = isLoading || rateLimited;

    return (
        <div className="flex flex-col h-[600px] w-full apple-card overflow-hidden">
            {/* Chat Header */}
            <div className="h-14 border-b border-white/5 bg-white/5 flex items-center px-6 justify-between backdrop-blur-xl">
                <div className="flex items-center gap-2">
                    <Sparkles size={16} className="text-indigo-400" />
                    <span className="font-semibold text-white text-sm">AI Assistant</span>
                </div>
                <div className="flex items-center gap-3">
                    {/* Provider Selector */}
                    <div className="relative">
                        <select
                            value={provider}
                            onChange={(e) => {
                                setProvider(e.target.value);
                                localStorage.setItem('marketmind_provider', e.target.value);
                            }}
                            className="appearance-none bg-white/5 border border-white/10 text-xs text-textSecondary rounded-lg pl-2.5 pr-7 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 cursor-pointer hover:bg-white/10 transition-colors"
                        >
                            <option value="gemini" className="bg-[#1c1c1e] text-white">Gemini 2.5</option>
                            <option value="groq" className="bg-[#1c1c1e] text-white">Groq Llama 3.3</option>
                        </select>
                        <ChevronDown size={12} className="absolute right-1.5 top-1/2 -translate-y-1/2 text-textSecondary pointer-events-none" />
                    </div>
                    {/* Generate Action Feature */}
                    {onGenerate && messages.filter(m => !m.isAi).length > 0 && (
                        <button
                            onClick={() => onGenerate(messages)}
                            disabled={isLoading}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-lg shadow-blue-500/25 transition-all disabled:opacity-50 animate-fadeIn"
                            title="Generate content from this chat context"
                        >
                            <Sparkles size={12} className="text-white" />
                            Generate
                        </button>
                    )}
                    <button
                        onClick={startNewConversation}
                        disabled={isLoading || messages.length <= 1}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-textSecondary hover:text-white hover:bg-white/10 border border-white/5 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Start new conversation"
                    >
                        <RotateCcw size={12} />
                        New Chat
                    </button>
                    <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${rateLimited ? 'bg-red-500' : isLoading ? 'bg-amber-500' : 'bg-green-500'} animate-pulse`}></span>
                        <span className="text-xs text-textSecondary">
                            {rateLimited ? `Rate limited (${rateLimitCountdown}s)` : isLoading ? 'Thinking...' : 'Online'}
                        </span>
                    </div>
                </div>
            </div>

            {/* Context Awareness Banner */}
            {(() => {
                const ctx = getCompanyContext();
                return ctx?.companyName ? (
                    <div className="px-4 py-2 bg-indigo-500/5 border-b border-indigo-500/10 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-400"></div>
                        <span className="text-[11px] text-indigo-300/80">
                            Using <strong className="text-indigo-300">{ctx.companyName}</strong> context
                        </span>
                    </div>
                ) : null;
            })()}

            {/* File Context Banner */}
            {(activeFileContext || fileContext) && (
                <div className="px-4 py-2 bg-emerald-500/10 border-b border-emerald-500/20 flex items-center justify-between animate-in fade-in slide-in-from-top-2">
                    <div className="flex items-center gap-2 overflow-hidden">
                        <FileText size={14} className="text-emerald-400 shrink-0" />
                        <span className="text-xs text-emerald-300 truncate font-medium">
                            {activeFileContext?.filename || "Injected Context"}
                        </span>
                        <span className="text-[10px] text-emerald-300/60 shrink-0">
                            (Attached to chat)
                        </span>
                    </div>
                    <button
                        onClick={() => {
                            if (activeFileContext) setActiveFileContext(null);
                            // We can't easily clear prop-based context, but we can hide the banner
                            // In a real app, parent should handle clearing
                        }}
                        className="p-1 hover:bg-emerald-500/20 rounded-full text-emerald-400/80 hover:text-emerald-300 transition-colors"
                        title="Remove file context"
                    >
                        <X size={12} />
                    </button>
                </div>
            )}

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                {messages.map(msg => (
                    <ChatMessage key={msg.id} message={msg.text} isAi={msg.isAi} />
                ))}
                {messages.length === 1 && !isLoading && (
                    <StarterPrompts context={context} onSelect={(text) => {
                        setInput(text);
                        // Optional: Auto-send could be done here if we refactor handleSend to accept args
                        // For now just fill input as requested
                    }} />
                )}
                {isLoading && <TypingIndicator />}
                <div ref={messagesEndRef} />
            </div>

            {/* Rate Limit Banner */}
            {rateLimited && (
                <div className="px-4 py-2.5 bg-amber-500/10 border-t border-amber-500/20 flex items-center gap-2">
                    <AlertTriangle size={14} className="text-amber-400 shrink-0" />
                    <span className="text-xs text-amber-300">
                        Rate limit reached. Chat will unlock in <strong>{rateLimitCountdown}s</strong>.
                    </span>
                </div>
            )}

            {/* Input Area */}
            <div className="p-4 border-t border-white/5 bg-white/[0.02]">
                <div className="relative flex items-center gap-2">
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileUpload}
                        accept=".pdf"
                        className="hidden"
                    />
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isDisabled || isUploading}
                        className="p-3 rounded-xl bg-white/5 border border-white/10 text-textSecondary hover:text-indigo-300 hover:border-indigo-500/30 transition-all disabled:opacity-30 disabled:cursor-not-allowed shrink-0"
                        title="Upload PDF context"
                    >
                        {isUploading ? <Loader2 size={20} className="animate-spin" /> : <Paperclip size={20} />}
                    </button>

                    <div className="relative flex-1">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            placeholder={rateLimited ? `Rate limited — try again in ${rateLimitCountdown}s...` : isLoading ? "Processing..." : "Type your instruction..."}
                            disabled={isDisabled}
                            className={`w-full bg-[#1c1c1e] text-white placeholder-textSecondary rounded-xl py-4 pl-5 pr-14 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500/50 border transition-all disabled:opacity-50
                            ${rateLimited ? 'border-amber-500/30' : 'border-white/5'}`}
                        />
                        <button
                            onClick={handleSend}
                            disabled={isDisabled || !input.trim()}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-500/25 disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                            {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChatInterface;
