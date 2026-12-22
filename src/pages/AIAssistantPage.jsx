import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Send,
  Trash2,
  Bot,
  User,
  ArrowRight,
  Radar,
  CalendarClock,
  Armchair,
  Download,
} from 'lucide-react';
import { useRail } from '../context/RailContext';
import { generateAIResponse } from '../utils/aiAssistant';
import { getStation } from '../data/railData';
import StatusBadge from '../components/StatusBadge';

const STARTER_PROMPTS = [
  'Give me a fleet summary',
  'Which trains are delayed?',
  'Track 22436 Vande Bharat',
  'Seats on 12951',
  'Schedule for 12002',
  'Fastest train right now',
];

function FormattedText({ text }) {
  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {text.split('\n').map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-1" />;
        // Simple inline **bold** parser without innerHTML
        const parts = line.split(/(\*\*.*?\*\*)/g);
        return (
          <p key={i} className="text-slate-100">
            {parts.map((part, idx) => {
              if (part.startsWith('**') && part.endsWith('**')) {
                return (
                  <strong key={idx} className="text-white font-semibold">
                    {part.slice(2, -2)}
                  </strong>
                );
              }
              return <span key={idx}>{part}</span>;
            })}
          </p>
        );
      })}
    </div>
  );
}

const WELCOME_MSG = {
  id: 'welcome',
  role: 'assistant',
  text: 'Welcome to **RailPulse AI Copilot**. I have live access to your active fleet, route telemetry, delay advisories, timetables, and seat capacity.\n\nAsk me anything in natural language — or click a quick prompt below to get started.',
  trains: [],
  suggestions: STARTER_PROMPTS.slice(0, 4),
  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
};

export default function AIAssistantPage() {
  const { trains, alerts, addToast } = useRail();
  const [messages, setMessages] = useState([WELCOME_MSG]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const sendPrompt = (promptText) => {
    const trimmed = promptText.trim();
    if (!trimmed || isTyping) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const reply = generateAIResponse(trimmed, trains, alerts);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          ...reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      setIsTyping(false);
    }, 600);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendPrompt(input);
  };

  const handleClear = () => {
    setMessages([WELCOME_MSG]);
    addToast('Conversation history cleared', 'info');
  };

  const handleExport = () => {
    const transcript = messages
      .map((m) => `[${m.timestamp}] ${m.role.toUpperCase()}:\n${m.text.replace(/\*\*/g, '')}\n`)
      .join('\n---\n\n');
    const blob = new Blob([transcript], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'railpulse-ai-chat.txt';
    a.click();
    URL.revokeObjectURL(url);
    addToast('Chat transcript downloaded', 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar: Quick Prompts & Context */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="glass-panel p-5 border-electric-400/25 space-y-3">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-electric-500 to-blue-700 flex items-center justify-center shadow-glow">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-display font-bold text-white leading-none">
                  RailPulse AI
                </h1>
                <p className="text-xs font-mono text-emerald-300 mt-1 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Synced · {trains.length} Active Trains
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Context-aware railway copilot powered by live demo fleet state. Changes you make in
              the Admin Dashboard immediately reflect in AI answers.
            </p>
          </div>

          <div className="glass-panel p-5 space-y-3">
            <h2 className="text-xs font-mono uppercase tracking-wider text-electric-300">
              Try Asking
            </h2>
            <div className="space-y-2">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendPrompt(prompt)}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl bg-navy-950/65 border border-white/10 hover:border-electric-400/45 hover:bg-electric-500/10 text-xs text-slate-200 hover:text-white transition-all flex items-center justify-between gap-2"
                >
                  <span>{prompt}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-electric-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>

          <div className="glass-panel p-4 flex items-center gap-2">
            <button type="button" onClick={handleExport} className="btn-secondary text-xs flex-1 py-2">
              <Download className="h-3.5 w-3.5" />
              Export Chat
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="btn-ghost text-xs flex-1 py-2 border border-white/10 text-rose-300 hover:bg-rose-500/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          </div>
        </aside>

        {/* Right Chat Window */}
        <section className="lg:col-span-8 glass-panel border-electric-400/25 flex flex-col h-[calc(100vh-11rem)] min-h-[540px] overflow-hidden">
          {/* Chat Topbar */}
          <div className="px-5 py-3.5 border-b border-white/10 bg-navy-950/60 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Bot className="h-4 w-4 text-electric-400" />
              <span className="text-sm font-display font-semibold text-white">
                AI Operations & Passenger Assistant
              </span>
            </div>
            <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
              Local Smart Engine · Zero API Key Required
            </span>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 animate-fade-in-up ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-electric-500 to-blue-700 flex items-center justify-center shrink-0 mt-0.5">
                      <Sparkles className="h-4 w-4 text-white" />
                    </div>
                  )}

                  <div className={`max-w-[85%] space-y-3 ${isUser ? 'items-end flex flex-col' : ''}`}>
                    <div
                      className={`rounded-2xl px-4 py-3 border ${
                        isUser
                          ? 'bg-gradient-to-r from-electric-600 to-blue-600 border-electric-400/40 text-white shadow-glow'
                          : 'bg-navy-950/75 border-electric-400/20 text-slate-100'
                      }`}
                    >
                      <FormattedText text={msg.text} />
                    </div>

                    {/* Embedded Train Status Cards */}
                    {!isUser && msg.trains && msg.trains.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
                        {msg.trains.map((t) => (
                          <div
                            key={t.id}
                            className="rounded-xl bg-navy-900/80 border border-electric-400/20 p-3 space-y-2"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-xs font-bold text-electric-300">
                                #{t.number}
                              </span>
                              <StatusBadge status={t.status} delayMinutes={t.delayMinutes} compact />
                            </div>
                            <p className="text-xs font-semibold text-white truncate">{t.name}</p>
                            <p className="text-[11px] text-slate-400">
                              {getStation(t.origin).code} → {getStation(t.destination).code} ·{' '}
                              <span className="font-mono text-slate-200">{t.speedKmh} km/h</span>
                            </p>
                            <div className="flex items-center gap-1.5 pt-1">
                              <Link
                                to={`/track?train=${t.number}`}
                                className="flex-1 text-center text-[11px] py-1 rounded-lg bg-electric-500/15 hover:bg-electric-500/25 text-electric-300 inline-flex items-center justify-center gap-1"
                              >
                                <Radar className="h-3 w-3" /> Track
                              </Link>
                              <Link
                                to={`/schedule?train=${t.number}`}
                                className="flex-1 text-center text-[11px] py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 inline-flex items-center justify-center gap-1"
                              >
                                <CalendarClock className="h-3 w-3" /> Time
                              </Link>
                              <Link
                                to={`/seats?train=${t.number}`}
                                className="flex-1 text-center text-[11px] py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 inline-flex items-center justify-center gap-1"
                              >
                                <Armchair className="h-3 w-3" /> Seats
                              </Link>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Quick Action Link */}
                    {!isUser && msg.quickLink && (
                      <Link
                        to={msg.quickLink.to}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-electric-300 hover:text-white transition-colors"
                      >
                        {msg.quickLink.label}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )}

                    {/* Follow-up chips */}
                    {!isUser && msg.suggestions && msg.suggestions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {msg.suggestions.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => sendPrompt(s)}
                            className="text-[11px] px-2.5 py-1 rounded-full bg-white/[0.04] border border-electric-400/20 text-slate-300 hover:text-white hover:border-electric-400/50 transition-colors"
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    )}

                    <span className="text-[10px] font-mono text-slate-500 px-1">
                      {msg.timestamp}
                    </span>
                  </div>

                  {isUser && (
                    <div className="h-8 w-8 rounded-xl bg-navy-800 border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                      <User className="h-4 w-4 text-slate-200" />
                    </div>
                  )}
                </div>
              );
            })}

            {isTyping && (
              <div className="flex items-center gap-3 animate-fade-in-up">
                <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-electric-500 to-blue-700 flex items-center justify-center shrink-0">
                  <Sparkles className="h-4 w-4 text-white animate-pulse" />
                </div>
                <div className="rounded-2xl bg-navy-950/75 border border-electric-400/20 px-4 py-3 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-electric-400 animate-bounce" />
                  <span
                    className="h-2 w-2 rounded-full bg-electric-400 animate-bounce"
                    style={{ animationDelay: '0.15s' }}
                  />
                  <span
                    className="h-2 w-2 rounded-full bg-electric-400 animate-bounce"
                    style={{ animationDelay: '0.3s' }}
                  />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input Composer */}
          <form
            onSubmit={handleSubmit}
            className="p-4 border-t border-white/10 bg-navy-950/70 flex items-center gap-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about train status, delays, routes, fares, or fleet metrics..."
              className="glass-input flex-1"
              disabled={isTyping}
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="btn-primary px-4 py-2.5 shrink-0"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
