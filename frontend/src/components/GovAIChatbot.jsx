import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Bot, User, Sparkles } from 'lucide-react';

export default function GovAIChatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'assistant', content: "Hello! I'm your GovAI Assistant. How can I help you analyze the electorate data today?" }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage = input.trim();
        setInput('');
        setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
        setIsLoading(true);

        try {
            // Using absolute URL or relative if proxied. We'll try relative to backend running on port 5000
            const response = await fetch('http://localhost:5000/api/ai/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('gov_token')}`
                },
                body: JSON.stringify({ message: userMessage })
            });

            const data = await response.json();

            if (data.success) {
                setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
            } else {
                setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I encountered an error processing that request." }]);
            }
        } catch (error) {
            console.error("Chat error:", error);
            // Mock fallback if backend endpoint isn't ready or fails
            setTimeout(() => {
                const fallbackResponses = [
                    "Based on the latest data, booth 42 shows a 15% increase in youth turnout likelihood.",
                    "The primary concern in Constituency A appears to be infrastructure, followed by employment.",
                    "I recommend focusing campaign efforts on the 25-34 demographic in the northern booths where margins are tightest.",
                    "Looking at the uploads, we have a total of 15,000 registered voters processed with a 98% validity rate."
                ];
                const reply = fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
                setMessages(prev => [...prev, { role: 'assistant', content: `[Offline Mode] ${reply}` }]);
            }, 1000);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50">
            {/* Chatbot Button */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="w-14 h-14 bg-gradient-to-r from-primary-600 to-indigo-600 rounded-full shadow-xl shadow-primary-500/30 flex items-center justify-center text-white hover:scale-110 transition-transform duration-200"
                >
                    <MessageSquare className="w-6 h-6" />
                </button>
            )}

            {/* Chat Window */}
            {isOpen && (
                <div className="w-[350px] sm:w-[400px] h-[500px] bg-slate-900 border border-slate-700/50 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 fade-in duration-300">
                    {/* Header */}
                    <div className="px-4 py-3 bg-gradient-to-r from-slate-800 to-slate-900 border-b border-surface-border flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center">
                                <Sparkles className="w-4 h-4 text-primary-400" />
                            </div>
                            <div>
                                <h3 className="text-sm font-semibold text-white">GovAI Assistant</h3>
                                <p className="text-xs text-primary-400">Online & Ready</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="text-slate-400 hover:text-white transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth">
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`flex max-w-[85%] gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                                    <div className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center mt-1 ${msg.role === 'user' ? 'bg-primary-600' : 'bg-slate-700'
                                        }`}>
                                        {msg.role === 'user' ? <User className="w-3 h-3 text-white" /> : <Bot className="w-3 h-3 text-primary-400" />}
                                    </div>
                                    <div className={`px-3 py-2 rounded-2xl text-sm ${msg.role === 'user'
                                        ? 'bg-primary-600 text-white rounded-tr-none'
                                        : 'bg-slate-800 text-slate-200 border border-slate-700/50 rounded-tl-none'
                                        }`}>
                                        {msg.content}
                                    </div>
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="flex max-w-[80%] gap-2">
                                    <div className="w-6 h-6 rounded-full shrink-0 bg-slate-700 flex items-center justify-center mt-1">
                                        <Bot className="w-3 h-3 text-primary-400" />
                                    </div>
                                    <div className="px-3 py-3 rounded-2xl bg-slate-800 border border-slate-700/50 rounded-tl-none flex gap-1 items-center">
                                        <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                        <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                        <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce"></div>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="p-3 bg-slate-900 border-t border-surface-border">
                        <form onSubmit={handleSubmit} className="flex gap-2">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Ask about booth stats, predictions..."
                                className="flex-1 bg-slate-800 border border-slate-700 text-sm rounded-full px-4 py-2 text-white placeholder-slate-400 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all"
                            />
                            <button
                                type="submit"
                                disabled={!input.trim() || isLoading}
                                className="w-10 h-10 shrink-0 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 disabled:hover:bg-primary-600 text-white rounded-full flex items-center justify-center transition-colors shadow-lg shadow-primary-500/20"
                            >
                                <Send className="w-4 h-4 ml-0.5" />
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
