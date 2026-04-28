import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Send, BrainCircuit, Loader2 } from 'lucide-react';

const MONTHS = [
  { value: 1, label: 'January' }, { value: 2, label: 'February' },
  { value: 3, label: 'March' }, { value: 4, label: 'April' },
  { value: 5, label: 'May' }, { value: 6, label: 'June' },
  { value: 7, label: 'July' }, { value: 8, label: 'August' },
  { value: 9, label: 'September' }, { value: 10, label: 'October' },
  { value: 11, label: 'November' }, { value: 12, label: 'December' }
];

const Chatbot = ({ transactions = [] }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [startMonth, setStartMonth] = useState(1);
  const [endMonth, setEndMonth] = useState(12);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [typing, setTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, typing]);

  // Initial Greeting Logic with Typewriter effect
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setTyping(true);
      const greetingText = "Hie, I am your AI-powered financial advisor. Please select a time period to generate financial insights?";
      let currentText = '';
      let i = 0;
      
      const interval = setInterval(() => {
        currentText += greetingText[i];
        setMessages([{ text: currentText, sender: 'bot', id: 'greeting' }]);
        i++;
        if (i === greetingText.length) {
          clearInterval(interval);
          setTyping(false);
        }
      }, 30);
    }
  }, [isOpen]);

  const generateInsights = () => {
    if (isAnalyzing) return;
    
    // Add User Request message
    const userMsg = {
      text: `Analyze data from ${MONTHS.find(m => m.value === Number(startMonth)).label} to ${MONTHS.find(m => m.value === Number(endMonth)).label}`,
      sender: 'user',
      id: Date.now()
    };
    
    setMessages(prev => [...prev, userMsg]);
    setIsAnalyzing(true);
    
    // Simulate loading state
    const loadingId = Date.now() + 1;
    setMessages(prev => [...prev, { text: 'Bot is analyzing your data...', sender: 'bot', isAnalyzing: true, id: loadingId }]);

    setTimeout(() => {
      // Remove loading message
      setMessages(prev => prev.filter(msg => msg.id !== loadingId));
      
      // Calculate data
      const filtered = transactions.filter(t => {
        const month = new Date(t.date).getMonth() + 1;
        return month >= Number(startMonth) && month <= Number(endMonth);
      });

      const income = filtered.filter(t => t.type === 'income').reduce((a, b) => a + Number(b.amount), 0);
      const expenses = filtered.filter(t => t.type === 'expense').reduce((a, b) => a + Number(b.amount), 0);
      
      // Find top category
      const expenseCats = {};
      filtered.filter(t => t.type === 'expense').forEach(t => {
        expenseCats[t.category] = (expenseCats[t.category] || 0) + Number(t.amount);
      });
      const topCategory = Object.keys(expenseCats).length > 0 
        ? Object.keys(expenseCats).reduce((a, b) => expenseCats[a] > expenseCats[b] ? a : b) 
        : 'N/A';

      // Advice logic
      let advice = "";
      if (income === 0 && expenses === 0) {
         advice = "No data found for this period. Start tracking your expenses to get insights!";
      } else if (income > expenses) {
         advice = "Great job! You are in surplus. Consider moving 20% to your 'Savings Goals'.";
      } else {
         advice = `Warning: Your spending is exceeding your income. Review your [${topCategory}] spending immediately.`;
      }

      const insightMessage = {
        sender: 'bot',
        id: Date.now() + 2,
        isInsight: true,
        data: { income, expenses, topCategory, advice }
      };

      setMessages(prev => [...prev, insightMessage]);
      setIsAnalyzing(false);
    }, 1500);
  };

  return (
    <div className="fixed bottom-8 right-8 z-[200]">
      {/* Floating Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="bg-indigo-600 text-white p-4 rounded-full shadow-[0_0_20px_rgba(79,70,229,0.5)] border border-indigo-400 hover:bg-indigo-500 transition-colors"
      >
        {isOpen ? <X size={24} /> : <Sparkles size={24} className="animate-pulse" />}
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="absolute bottom-20 right-0 w-[350px] md:w-[400px] bg-white/80 dark:bg-slate-900/90 backdrop-blur-2xl rounded-[3rem] border border-slate-100 dark:border-white/10 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-6 border-b border-slate-100 dark:border-white/5 flex items-center gap-4 bg-gradient-to-r from-indigo-500/10 to-transparent">
              <div className="bg-indigo-100 dark:bg-indigo-500/20 p-2.5 rounded-2xl text-indigo-600 shadow-inner border border-indigo-200 dark:border-indigo-500/30">
                <BrainCircuit size={24} />
              </div>
              <div>
                <h4 className="font-black text-slate-800 dark:text-white tracking-tight">AI Advisor</h4>
                <p className="text-[10px] uppercase font-bold tracking-widest text-emerald-500 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Online
                </p>
              </div>
            </div>

            {/* Chat Area */}
            <div className="h-96 overflow-y-auto p-6 space-y-6">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.sender === 'bot' ? 'justify-start' : 'justify-end'}`}>
                  {msg.isAnalyzing ? (
                    <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-[1.5rem] rounded-tl-none flex items-center gap-3 text-slate-500 text-sm font-bold border border-slate-200 dark:border-slate-700 shadow-sm">
                      <Loader2 size={16} className="animate-spin text-indigo-500" />
                      {msg.text}
                    </div>
                  ) : msg.isInsight ? (
                    <div className="bg-slate-100 dark:bg-slate-800 p-5 rounded-[2rem] rounded-tl-none border border-slate-200 dark:border-slate-700 shadow-sm max-w-[90%] space-y-4">
                       <h5 className="font-black text-slate-800 dark:text-white flex items-center gap-2"><Sparkles size={16} className="text-yellow-500" /> Financial Insight</h5>
                       
                       <div className="space-y-2 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-700/50">
                          <div className="flex justify-between items-center text-sm font-bold">
                             <span className="text-slate-500">💰 Income</span>
                             <span className="text-emerald-500 tabular-nums">₹{msg.data.income.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between items-center text-sm font-bold">
                             <span className="text-slate-500">📉 Expenses</span>
                             <span className="text-rose-500 tabular-nums">₹{msg.data.expenses.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between items-center text-sm font-bold pt-2 border-t border-slate-100 dark:border-slate-800">
                             <span className="text-slate-500">🔥 Top Category</span>
                             <span className="text-indigo-500">{msg.data.topCategory}</span>
                          </div>
                       </div>
                       
                       <div className={`p-4 rounded-2xl text-xs font-bold leading-relaxed border ${msg.data.income > msg.data.expenses ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-emerald-400' : 'bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-500/10 dark:border-rose-500/30 dark:text-rose-400'}`}>
                          {msg.data.advice}
                       </div>
                    </div>
                  ) : (
                    <div className={`max-w-[85%] p-4 rounded-[1.5rem] text-sm font-bold leading-relaxed shadow-sm ${
                      msg.sender === 'bot' 
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-tl-none border border-slate-200 dark:border-slate-700' 
                        : 'bg-indigo-600 text-white rounded-tr-none'
                    }`}>
                      {msg.text}
                    </div>
                  )}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Module: Range Picker */}
            <div className="p-5 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-700 flex flex-col gap-3">
              <div className="flex gap-2">
                <select 
                  className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={startMonth}
                  onChange={(e) => setStartMonth(e.target.value)}
                  disabled={isAnalyzing || typing}
                >
                  {MONTHS.map(m => <option key={`start-${m.value}`} value={m.value}>{m.label}</option>)}
                </select>
                <span className="text-slate-400 self-center font-bold">to</span>
                <select 
                  className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={endMonth}
                  onChange={(e) => setEndMonth(e.target.value)}
                  disabled={isAnalyzing || typing}
                >
                  {MONTHS.map(m => <option key={`end-${m.value}`} value={m.value}>{m.label}</option>)}
                </select>
              </div>
              <button 
                onClick={generateInsights}
                disabled={isAnalyzing || typing || Number(startMonth) > Number(endMonth)}
                className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:hover:bg-emerald-500 text-white font-black uppercase tracking-widest text-[11px] py-3 rounded-xl transition-colors shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
              >
                {isAnalyzing ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                Generate Insights
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Chatbot;
