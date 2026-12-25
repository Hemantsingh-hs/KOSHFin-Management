import React, { useState, useRef, useEffect } from 'react';
import { Bot, Sparkles, Send, Lightbulb, Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import api from '../services/api';

export default function AIAssistant() {
  const { user, summary, properties } = useApp();

  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: `Hello ${user?.displayName || user?.name || 'Owner'}! I'm your KoshFin AI Financial Advisor. I'm connected to your live MongoDB database with ${properties.length} properties, ${summary.occupiedRooms || 0} occupied rooms, and current monthly inflow of ₹${Number(summary.monthlyIncome || 0).toLocaleString('en-IN')}. How can I assist your portfolio today?`,
    },
  ]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const quickPrompts = [
    'Pending payment details',
    'Analyze my current cash flow',
    'Which property has vacancy?',
    'Show all tenants',
    'Draft a polite rent reminder message',
    'Tips to save on utility bills',
  ];

  const userInitials =
    user?.initials ||
    (user?.name
      ? user.name
          .split(' ')
          .map((n) => n[0])
          .join('')
          .slice(0, 2)
          .toUpperCase()
      : 'PO');

  const handleSend = async (text) => {
    const q = (text ?? inputQuery).trim();
    if (!q || isLoading) return;

    const userMsg = { sender: 'user', text: q };
    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setIsLoading(true);

    try {
      const res = await api.ai.chat(q);
      const replyText =
        res?.reply || 'Sorry, I could not generate an answer from your database right now.';
      setMessages((prev) => [...prev, { sender: 'ai', text: replyText }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: `⚠️ Unable to reach the AI backend (${err.message}). Make sure the backend server and MongoDB are running.`,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-12 flex flex-col h-[calc(100vh-8rem)]">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
          <div className="p-1.5 rounded-xl bg-[#5243C2] text-white">
            <Sparkles className="w-5 h-5" />
          </div>
          <span>AI Financial & Property Assistant</span>
        </h1>
        <p className="text-sm font-medium text-slate-400 mt-1">
          Instant portfolio analysis, pending payment tracking, rent optimization, and automated messaging advice.
        </p>
      </div>

      {/* Chat Window */}
      <div className="flex-1 bg-white rounded-3xl border border-slate-100 shadow-[0_2px_16px_rgba(0,0,0,0.04)] flex flex-col overflow-hidden">
        {/* Messages Body */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3 ${
                m.sender === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {m.sender === 'ai' && (
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Bot className="w-5 h-5" />
                </div>
              )}

              <div
                className={`max-w-xl p-4 rounded-2xl text-sm leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-[#5243C2] text-white rounded-tr-none'
                    : 'bg-slate-50 border border-slate-100 text-slate-800 rounded-tl-none whitespace-pre-line'
                }`}
              >
                {m.text}
              </div>

              {m.sender === 'user' && (
                <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-xs shrink-0">
                  {userInitials}
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-start gap-3 justify-start">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                <Bot className="w-5 h-5" />
              </div>
              <div className="p-4 rounded-2xl rounded-tl-none bg-slate-50 border border-slate-100 text-slate-500 text-sm flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-[#5243C2]" />
                <span>Checking live database...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompts */}
        <div className="p-3 bg-[#F8FAFC] border-t border-slate-100 flex items-center gap-2 overflow-x-auto">
          <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 ml-2" />
          {quickPrompts.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(p)}
              disabled={isLoading}
              className="px-3 py-1.5 rounded-full bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:border-[#5243C2] hover:text-[#5243C2] disabled:opacity-50 transition whitespace-nowrap cursor-pointer shadow-2xs"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-4 bg-white border-t border-slate-100 flex items-center gap-3"
        >
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder="Ask about pending payments, tenants, rooms, cash flow, or expenses..."
            className="flex-1 px-4 py-3 bg-[#F8FAFC] rounded-2xl border border-slate-200 focus:outline-none focus:border-[#5243C2] focus:bg-white transition text-sm text-slate-800"
          />
          <button
            type="submit"
            disabled={isLoading || !inputQuery.trim()}
            className="p-3 rounded-2xl bg-[#5243C2] hover:bg-[#4335a9] disabled:opacity-50 text-white transition shadow-md shadow-indigo-200 shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
