import React, { useState, useContext } from 'react';
import axios from 'axios';
import { IndianRupee, Plus, Trash2, Edit2, Wallet, PieChart as ChartIcon, LayoutDashboard, LogOut, ArrowUpCircle, ArrowDownCircle, TrendingUp, X, Clock, Calendar, RefreshCcw, ListFilter, Sun, Moon, Monitor, CheckCircle, Menu, AlertTriangle, Upload, Download, Users } from 'lucide-react';
import Papa from 'papaparse';
import Analytics from './Analytics';
import ReportModal from './ReportModal';
import Auth from './Auth';
import Landing from './Landing';
import SavingsGoals from './SavingsGoals';
import Investments from './Investments';
import BudgetOverview from './BudgetOverview';
import VisualizationSuite from './VisualizationSuite';
import CalendarWidget from './CalendarWidget';
import RecurringTransactions from './RecurringTransactions';
import Chatbot from './Chatbot';
import Groups from './Groups';
import { GlobalContext } from './context/GlobalState';
import { ThemeContext } from './context/ThemeContext';

function App() {
  const { user, logout, transactions, budgets, goals, recurring, fetchData } = useContext(GlobalContext);
  const { theme, setTheme } = useContext(ThemeContext);

  const [view, setView] = useState('dashboard'); // dashboard, transactions, analytics, investments, recurring
  const [showForm, setShowForm] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [rollover, setRollover] = useState(false);
  const [transactionFilter, setTransactionFilter] = useState('All');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [toast, setToast] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);

  const [form, setForm] = useState({ title: '', amount: '', date: new Date().toISOString().split('T')[0], category: 'Food', type: 'expense', tag: 'Need' });

  const showToast = (message, type = 'success') => {
      setToast({ message, type });
      setTimeout(() => setToast(null), 4000);
  };

  const handleFileUpload = async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      if (file.name.toLowerCase().endsWith('.pdf')) {
          const formData = new FormData();
          formData.append('file', file);
          
          try {
              const res = await axios.post('http://localhost:5000/api/transactions/upload-pdf', formData, {
                  headers: { 'Content-Type': 'multipart/form-data' }
              });
              showToast(`Successfully imported ${res.data.length} transactions from PDF!`);
              fetchData();
          } catch (err) {
              showToast(err.response?.data?.error || "Failed to import PDF", "warning");
          }
      } else {
          Papa.parse(file, {
              header: true,
              skipEmptyLines: true,
              complete: async (results) => {
                  try {
                      const data = results.data
                          .filter(row => (row.Title || row.title) && (row.Amount || row.amount))
                          .map(row => {
                              let rawType = String(row.Type || row.type || '').toLowerCase().trim();
                              let typeValue = ['income', 'expense', 'investment'].includes(rawType) ? rawType : (rawType.includes('inc') ? 'income' : rawType.includes('inv') ? 'investment' : 'expense');
                              
                              let rawTag = String(row.Tag || row.tag || '').trim();
                              let tagValue = rawTag ? (rawTag.charAt(0).toUpperCase() + rawTag.slice(1).toLowerCase()) : 'None';
                              if (!['Need', 'Want', 'None'].includes(tagValue)) tagValue = 'None';

                              return {
                                  title: String(row.Title || row.title).trim(),
                                  amount: Number(String(row.Amount || row.amount).replace(/[^\d.-]/g, '')),
                                  category: String(row.Category || row.category || 'Other').trim(),
                                  type: typeValue,
                                  tag: tagValue,
                                  date: new Date().toISOString()
                              };
                          });

                      if (data.length === 0) {
                          showToast("No valid rows found in CSV", "warning");
                          return;
                      }

                      await axios.post('http://localhost:5000/api/transactions/bulk', data);
                      showToast(`Successfully imported ${data.length} transactions!`);
                      fetchData();
                  } catch (err) {
                      showToast(err.response?.data?.details || err.response?.data?.error || err.message || "Failed to import CSV", "warning");
                  }
              }
          });
      }
      e.target.value = null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
        if (editingId) {
            await axios.put(`http://localhost:5000/api/transactions/${editingId}`, form);
        } else {
            await axios.post('http://localhost:5000/api/transactions', form);
        }

        let toastMessage = `Successfully ${editingId ? 'updated' : 'added'} ${form.type}!`;
        let toastType = 'success';
        
        if (form.type === 'expense') {
            const currentSpent = transactions.filter(t => t.category === form.category && t.type === 'expense' && t._id !== editingId).reduce((a,c) => a + Number(c.amount), 0);
            const categoryBudget = budgets?.find(b => b.category === form.category)?.limit || 5000;
            if (currentSpent + Number(form.amount) > categoryBudget) {
                toastMessage = `Warning: You have exceeded your budget for ${form.category}!`;
                toastType = 'warning';
            }
        }
        
        showToast(toastMessage, toastType);

        setForm({ title: '', amount: '', date: new Date().toISOString().split('T')[0], category: 'Food', type: 'expense', tag: 'Need' });
        setEditingId(null);
        setShowForm(false);
        fetchData();
    } catch (err) { alert("Error saving transaction"); }
  };

  const deleteTransaction = async (id) => {
    if (window.confirm("Delete this transaction?")) {
      try {
        await axios.delete(`http://localhost:5000/api/transactions/${id}`);
        fetchData();
      } catch (err) { alert("Error deleting transaction"); }
    }
  };

  // --- Financial Calculations (Corrected according to the prompt) ---
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((a, c) => a + Number(c.amount), 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((a, c) => a + Number(c.amount), 0);
  const totalInvested = transactions.filter(t => t.type === 'investment').reduce((a, c) => a + Number(c.amount), 0);
  
  // Net Balance = Total Income - (Total Expenses + Total Investments)
  const balance = totalIncome - (totalExpense + totalInvested);

  // Unified Transactions filtering
  const filteredTransactions = transactions.filter(t => {
      if (transactionFilter === 'All') return true;
      if (transactionFilter === 'Income') return t.type === 'income';
      if (transactionFilter === 'Expense') return t.type === 'expense';
      if (transactionFilter === 'Investment') return t.type === 'investment';
      return true;
  });

  if (!user) {
      if (showAuth) return <Auth onBack={() => setShowAuth(false)} />;
      return <Landing onAuthClick={() => setShowAuth(true)} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col md:flex-row font-sans transition-colors duration-500">
      
      {/* Sidebar Navigation */}
      <aside className={`w-full ${isSidebarOpen ? 'md:w-64' : 'md:w-28'} bg-slate-900 text-white p-6 shrink-0 flex flex-col justify-between min-h-screen shadow-2xl transition-all duration-500`}>
        <div>
          <div className={`flex items-center ${isSidebarOpen ? 'justify-between' : 'justify-center'} mb-12`}>
            {isSidebarOpen && (
              <div className="flex items-center gap-3 overflow-hidden">
                <img src="/logo.jpeg" alt="SpendWise Logo" className="w-10 h-10 object-cover rounded-2xl shadow-lg shadow-indigo-500/20 shrink-0" />
                <h1 className="text-2xl font-black tracking-tighter italic uppercase text-indigo-400 whitespace-nowrap">SpendWise</h1>
              </div>
            )}
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="text-slate-400 hover:text-white transition-colors p-2 bg-slate-800/50 hover:bg-slate-800 rounded-xl shrink-0">
              <Menu size={20} />
            </button>
          </div>
          <nav className="space-y-3">
            <button onClick={() => setView('dashboard')} title="Dashboard" className={`w-full flex items-center ${isSidebarOpen ? 'gap-3 px-4' : 'justify-center'} py-4 rounded-2xl transition-all duration-300 ${view === 'dashboard' ? 'bg-indigo-600 shadow-xl shadow-indigo-500/20' : 'hover:bg-slate-800 opacity-60'}`}>
              <LayoutDashboard size={20} /> {isSidebarOpen && <span className="font-bold whitespace-nowrap">Dashboard</span>}
            </button>
            <button onClick={() => setView('transactions')} title="History" className={`w-full flex items-center ${isSidebarOpen ? 'gap-3 px-4' : 'justify-center'} py-4 rounded-2xl transition-all duration-300 ${view === 'transactions' ? 'bg-indigo-600 shadow-xl shadow-indigo-500/20' : 'hover:bg-slate-800 opacity-60'}`}>
              <ListFilter size={20} /> {isSidebarOpen && <span className="font-bold whitespace-nowrap">History</span>}
            </button>
            <button onClick={() => setView('analytics')} title="Analytics" className={`w-full flex items-center ${isSidebarOpen ? 'gap-3 px-4' : 'justify-center'} py-4 rounded-2xl transition-all duration-300 ${view === 'analytics' ? 'bg-indigo-600 shadow-xl shadow-indigo-500/20' : 'hover:bg-slate-800 opacity-60'}`}>
              <ChartIcon size={20} /> {isSidebarOpen && <span className="font-bold whitespace-nowrap">Analytics</span>}
            </button>
            <button onClick={() => setView('budget')} title="Budget" className={`w-full flex items-center ${isSidebarOpen ? 'gap-3 px-4' : 'justify-center'} py-4 rounded-2xl transition-all duration-300 ${view === 'budget' ? 'bg-indigo-600 shadow-xl shadow-indigo-500/20' : 'hover:bg-slate-800 opacity-60'}`}>
              <CheckCircle size={20} /> {isSidebarOpen && <span className="font-bold whitespace-nowrap">Budget</span>}
            </button>
            <button onClick={() => setView('groups')} title="Groups" className={`w-full flex items-center ${isSidebarOpen ? 'gap-3 px-4' : 'justify-center'} py-4 rounded-2xl transition-all duration-300 ${view === 'groups' ? 'bg-indigo-600 shadow-xl shadow-indigo-500/20 text-white' : 'hover:bg-slate-800 opacity-60 text-slate-300'}`}>
              <Users size={20} /> {isSidebarOpen && <span className="font-bold whitespace-nowrap">Groups</span>}
            </button>
            <button onClick={() => setView('recurring')} title="Recurring" className={`w-full flex items-center ${isSidebarOpen ? 'gap-3 px-4' : 'justify-center'} py-4 rounded-2xl transition-all duration-300 ${view === 'recurring' ? 'bg-emerald-600 shadow-xl shadow-emerald-500/20 text-white' : 'hover:bg-slate-800 opacity-60 text-slate-300'}`}>
              <RefreshCcw size={20} /> {isSidebarOpen && <span className="font-bold text-emerald-100 whitespace-nowrap">Recurring</span>}
            </button>
            <button onClick={() => setView('investments')} title="Investments" className={`w-full flex items-center ${isSidebarOpen ? 'gap-3 px-4' : 'justify-center'} py-4 rounded-2xl transition-all duration-300 ${view === 'investments' ? 'bg-indigo-600 shadow-xl shadow-indigo-500/20' : 'hover:bg-slate-800 opacity-60'}`}>
              <TrendingUp size={20} /> {isSidebarOpen && <span className="font-bold whitespace-nowrap">Investments</span>}
            </button>
          </nav>
        </div>
        <div className="mt-10 border-t border-slate-800 pt-8 space-y-6">
          {/* Theme Toggles */}
          <div className={`bg-slate-800/50 p-1.5 rounded-2xl flex ${isSidebarOpen ? 'items-center justify-between flex-row' : 'flex-col gap-2'} ring-1 ring-slate-700/50`}>
             <button onClick={() => setTheme('light')} title="Light Mode" className={`flex-1 flex justify-center py-2.5 rounded-xl transition-all duration-300 ${theme === 'light' ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-400 hover:text-white hover:bg-slate-700/50'}`}><Sun size={16} /></button>
             <button onClick={() => setTheme('system')} title="System Theme" className={`flex-1 flex justify-center py-2.5 rounded-xl transition-all duration-300 ${theme === 'system' ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-400 hover:text-white hover:bg-slate-700/50'}`}><Monitor size={16} /></button>
             <button onClick={() => setTheme('dark')} title="Dark Mode" className={`flex-1 flex justify-center py-2.5 rounded-xl transition-all duration-300 ${theme === 'dark' ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-400 hover:text-white hover:bg-slate-700/50'}`}><Moon size={16} /></button>
          </div>
          <div>
            {isSidebarOpen && <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-4 overflow-hidden whitespace-nowrap">Account: {user.name}</p>}
            <button onClick={logout} title="Logout" className={`w-full text-rose-400 flex items-center justify-center ${isSidebarOpen ? 'gap-2 px-3' : ''} py-3 rounded-xl border border-rose-400/20 hover:bg-rose-500 hover:text-white transition-all font-bold text-sm`}><LogOut size={16} /> {isSidebarOpen && <span className="whitespace-nowrap">Logout</span>}</button>
          </div>
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-12 overflow-y-auto">
        
        {view === 'dashboard' ? (
          <>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-10">
              <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">Financial Hub</h2>
              <div className="flex gap-3 w-full sm:w-auto">
                <button onClick={() => {setForm({title:'', amount:'', date: new Date().toISOString().split('T')[0], category:'Salary', type:'income', tag:'None'}); setEditingId(null); setShowForm(true);}} className="flex-1 bg-emerald-100 text-emerald-700 px-4 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-emerald-200 transition">+ Income</button>
                <button onClick={() => {setForm({title:'', amount:'', date: new Date().toISOString().split('T')[0], category:'Food', type:'expense', tag:'Need'}); setEditingId(null); setShowForm(true);}} className="flex-1 bg-rose-100 text-rose-700 px-4 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-rose-200 transition">+ Expense</button>
                <button onClick={() => {setForm({title:'', amount:'', date: new Date().toISOString().split('T')[0], category:'Mutual Fund', type:'investment', tag:'None'}); setEditingId(null); setShowForm(true);}} className="flex-1 bg-indigo-600 text-white px-4 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-700 transition shadow-xl">+ Investment</button>
              </div>
            </div>

            {/* Bento-Style Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
              <div className="bg-slate-900 text-white p-8 rounded-[3rem] shadow-2xl relative overflow-hidden group">
                <div className="absolute -right-4 -top-4 bg-indigo-500/20 w-32 h-32 rounded-full blur-3xl group-hover:bg-indigo-500/40 transition-all duration-500"></div>
                <p className="opacity-40 text-[10px] font-black uppercase tracking-[0.3em] mb-3 text-indigo-300">Net Balance</p>
                <h3 className="text-4xl font-black tracking-tighter">₹ {balance.toLocaleString()}</h3>
              </div>
              <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">Monthly Income</p>
                <h3 className="text-3xl font-black text-emerald-500 tracking-tighter">₹ {totalIncome.toLocaleString()}</h3>
              </div>
              <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">Total Expenses</p>
                <h3 className="text-3xl font-black text-rose-500 tracking-tighter">₹ {totalExpense.toLocaleString()}</h3>
              </div>
              <div className="bg-indigo-50 dark:bg-slate-800/50 p-8 rounded-[3rem] border border-indigo-100 dark:border-slate-700/50 flex flex-col justify-between">
                <p className="text-indigo-400 text-[10px] font-black uppercase tracking-widest mb-1">Total Investments</p>
                <h3 className="text-3xl font-black text-indigo-600 tracking-tighter">₹ {totalInvested.toLocaleString()}</h3>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              <div className="lg:col-span-2 space-y-12">
                {/* Budget Bars Section */}
                <div className="bg-white dark:bg-slate-900 p-10 rounded-[3.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
                  <h4 className="font-black text-[11px] uppercase tracking-[0.2em] text-slate-400 mb-8 flex items-center gap-2">Budget Limits <div className="h-px bg-slate-100 dark:bg-slate-800 flex-1"></div></h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
                    {['Food', 'Transport', 'Rent', 'Shopping'].map(cat => {
                      const spent = transactions.filter(t => t.category === cat && t.type === 'expense').reduce((a,c) => a + Number(c.amount), 0);
                      const limit = 5000; 
                      const percent = Math.min((spent / limit) * 100, 100);
                      const color = percent > 90 ? 'bg-rose-500' : percent > 70 ? 'bg-amber-400' : 'bg-emerald-500';
                      return (
                        <div key={cat} className="space-y-3">
                          <div className="flex justify-between text-[11px] font-black uppercase text-slate-500 tracking-wider"><span>{cat}</span><span>{Math.round(percent)}%</span></div>
                          <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden shadow-inner"><div className={`h-full ${color} transition-all duration-1000 rounded-full`} style={{width: `${percent}%`}}></div></div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Transactions Summary */}
                <div className="space-y-6">
                   <h4 className="font-black text-slate-800 flex items-center gap-2 mb-4 tracking-tight text-xl"><Clock size={22} className="text-indigo-500" /> Recent Activity</h4>
                   {transactions.length === 0 ? (
                       <div className="p-16 text-center bg-white dark:bg-slate-900 rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-slate-800 text-slate-400 font-bold italic">No records found. Start by adding a transaction.</div>
                   ) : (
                       transactions.slice(0, 5).map(t => (
                        <div key={t._id} className="bg-white dark:bg-slate-800/50 p-6 rounded-[2.5rem] flex justify-between items-center border border-slate-50 dark:border-slate-700/50 group transition-all duration-300 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-500/5">
                          <div className="flex items-center gap-5">
                            <div className={`p-4 rounded-2xl ${t.type === 'income' ? 'bg-emerald-50 text-emerald-600' : t.type === 'investment' ? 'bg-indigo-50 text-indigo-600' : 'bg-rose-50 text-rose-600'}`}>
                              {t.type === 'income' ? <ArrowUpCircle size={24} /> : t.type === 'investment' ? <TrendingUp size={24} /> : <ArrowDownCircle size={24} />}
                            </div>
                            <div>
                                <p className="font-bold text-slate-800 text-lg">{t.title}</p>
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.category} • {new Date(t.date).toLocaleDateString()}</span>
                                    {t.type === 'expense' && <span className={`text-[9px] font-black px-2 py-0.5 rounded-md ${t.tag === 'Need' ? 'bg-indigo-50 text-indigo-500' : 'bg-amber-50 text-amber-500'}`}>{t.tag}</span>}
                                </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-6">
                            <span className={`font-black text-xl ${t.type === 'income' ? 'text-emerald-500' : t.type === 'investment' ? 'text-indigo-500' : 'text-slate-800'}`}>
                                {t.type === 'income' ? '+' : '-'} ₹{Number(t.amount).toLocaleString()}
                            </span>
                            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition duration-300">
                                <button onClick={() => { setForm({...t, date: new Date(t.date).toISOString().split('T')[0]}); setEditingId(t._id); setShowForm(true); }} className="p-2 bg-indigo-50 text-indigo-500 hover:bg-indigo-500 hover:text-white rounded-lg transition shadow-sm"><Edit2 size={16} /></button>
                                <button onClick={() => deleteTransaction(t._id)} className="p-2 bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white rounded-lg transition shadow-sm"><Trash2 size={16} /></button>
                            </div>
                          </div>
                        </div>
                      ))
                   )}
                   {transactions.length > 5 && (
                       <button onClick={() => setView('transactions')} className="w-full mt-4 text-sm font-bold text-slate-400 hover:text-indigo-600">View History</button>
                   )}
                </div>
              </div>

              {/* Right Side Widgets */}
              <div className="lg:col-span-1 space-y-8">
                <CalendarWidget transactions={transactions} />
                <SavingsGoals goals={goals} refresh={fetchData} />
              </div>
            </div>
          </>
        ) : view === 'transactions' ? (
          
          <div className="space-y-8 animate-in fade-in duration-500">
             <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 mb-8 bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
                <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Transaction History</h2>
                
                <div className="flex flex-wrap items-center gap-4 w-full xl:w-auto">
                    {/* CSV/PDF Upload Input */}
                    <input type="file" id="csv-upload" accept=".csv, .pdf" className="hidden" onChange={handleFileUpload} />
                    
                    <button 
                        onClick={() => document.getElementById('csv-upload').click()}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white px-6 py-3 rounded-2xl font-bold transition-all hover:scale-105 shadow-lg shadow-blue-500/20"
                    >
                        <Upload size={18} /> Import
                    </button>
                    
                    <button 
                        onClick={() => setShowReportModal(true)}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-500 hover:from-violet-500 hover:to-indigo-400 text-white px-6 py-3 rounded-2xl font-bold transition-all hover:scale-105 shadow-lg shadow-indigo-500/20"
                    >
                        <Download size={18} /> Export
                    </button>

                    <select className="flex-1 sm:flex-none p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold focus:outline-indigo-500 shadow-sm dark:text-white appearance-none" value={transactionFilter} onChange={e => setTransactionFilter(e.target.value)}>
                        <option value="All">All Types</option>
                        <option value="Income">Income Only</option>
                        <option value="Expense">Expenses Only</option>
                        <option value="Investment">Investments Only</option>
                    </select>
                </div>
             </div>
             <VisualizationSuite transactions={transactions} />

             <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800 min-h-[500px]">
                {filteredTransactions.length === 0 ? (
                    <div className="flex h-64 items-center justify-center text-slate-400 font-bold italic">No transactions match your filter.</div>
                ) : (
                    <div className="space-y-4">
                        {filteredTransactions.map(t => (
                            <div key={t._id} className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-3xl flex justify-between items-center border border-slate-100 dark:border-slate-700/50 group transition hover:border-indigo-200 dark:hover:border-indigo-500/30 hover:shadow-lg">
                                <div className="flex items-center gap-5">
                                    <div className={`p-4 rounded-2xl ${t.type === 'income' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400' : t.type === 'investment' ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400' : 'bg-rose-100 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400'}`}>
                                        {t.type === 'income' ? <ArrowUpCircle size={20} /> : t.type === 'investment' ? <TrendingUp size={20} /> : <ArrowDownCircle size={20} />}
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-800 dark:text-slate-200">{t.title}</p>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.category} • {new Date(t.date).toLocaleDateString()}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-6">
                                    <span className={`font-black text-lg ${t.type === 'income' ? 'text-emerald-500' : t.type === 'investment' ? 'text-indigo-500' : 'text-slate-800'}`}>
                                        {t.type === 'income' ? '+' : '-'} ₹{Number(t.amount).toLocaleString()}
                                    </span>
                                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition duration-300">
                                        <button onClick={() => { setForm({...t, date: new Date(t.date).toISOString().split('T')[0]}); setEditingId(t._id); setShowForm(true); }} className="p-2 bg-indigo-50 text-indigo-500 hover:bg-indigo-500 hover:text-white rounded-lg transition"><Edit2 size={16} /></button>
                                        <button onClick={() => deleteTransaction(t._id)} className="p-2 bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white rounded-lg transition"><Trash2 size={16} /></button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
             </div>
          </div>

        ) : view === 'analytics' ? (
          <Analytics transactions={transactions} />
        ) : view === 'budget' ? (
          <BudgetOverview transactions={transactions} budgets={budgets} refresh={fetchData} />
        ) : view === 'recurring' ? (
          <RecurringTransactions recurring={recurring} refresh={fetchData} />
        ) : view === 'groups' ? (
          <Groups />
        ) : (
          <Investments transactions={transactions} refresh={fetchData} />
        )}

        {/* Toast Notification */}
        {toast && (
          <div className="fixed bottom-6 right-6 z-[200] animate-in slide-in-from-bottom-5 fade-in duration-300">
            <div className={`flex items-center gap-3 p-4 rounded-2xl shadow-2xl border font-bold ${toast.type === 'warning' ? 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/30' : 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/30'}`}>
               {toast.type === 'warning' ? <AlertTriangle size={20} /> : <CheckCircle size={20} />}
               <p>{toast.message}</p>
               <button onClick={() => setToast(null)} className="ml-4 opacity-50 hover:opacity-100 transition-opacity"><X size={16}/></button>
            </div>
          </div>
        )}

        {/* --- GLOBAL REPORT MODAL --- */}
        {showReportModal && (
            <ReportModal transactions={transactions} onClose={() => setShowReportModal(false)} />
        )}

        {/* --- GLOBAL TRANSACTION MODAL --- */}
        {showForm && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-6 z-[100]">
            <div className="bg-white dark:bg-slate-900 p-10 rounded-[3.5rem] shadow-2xl w-full max-w-lg animate-in fade-in zoom-in duration-300 border border-slate-100 dark:border-slate-800">
              <div className="flex justify-between items-center mb-10">
                <div>
                    <h4 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{editingId ? 'Update' : 'New'} Transaction</h4>
                    <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">Type: {form.type}</p>
                </div>
                <button onClick={() => setShowForm(false)} className="bg-slate-100 p-3 rounded-full text-slate-400 hover:text-slate-900 transition-all"><X size={24} /></button>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-2 block tracking-widest">Description</label>
                    <input className="w-full p-5 bg-slate-50 dark:bg-slate-800/50 border-0 rounded-[1.5rem] focus:ring-4 ring-indigo-500/10 transition-all font-bold text-slate-800 dark:text-slate-200 outline-none" placeholder="E.g. Monthly Internet Bill" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-2 block tracking-widest">Amount (INR)</label>
                        <input type="number" min="1" step="any" onKeyDown={(e) => ['e', 'E', '+', '-'].includes(e.key) && e.preventDefault()} className="w-full p-5 bg-slate-50 dark:bg-slate-800/50 border-0 rounded-[1.5rem] focus:ring-4 ring-indigo-500/10 transition-all font-bold text-slate-800 dark:text-slate-200 outline-none" placeholder="0.00" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} required />
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-2 block tracking-widest">Date</label>
                        <input type="date" className="w-full p-5 bg-slate-50 dark:bg-slate-800/50 border-0 rounded-[1.5rem] focus:ring-4 ring-indigo-500/10 transition-all font-bold text-slate-500 dark:text-slate-400 outline-none" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-2 block tracking-widest">Category</label>
                        <select className="w-full p-5 bg-slate-50 dark:bg-slate-800/50 border-0 rounded-[1.5rem] font-bold text-slate-700 dark:text-slate-300 outline-none appearance-none" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                            {form.type === 'income' && (
                                <>
                                    <option value="Salary">💰 Salary</option>
                                    <option value="Freelance">💻 Freelance</option>
                                    <option value="Gift">🎁 Gift</option>
                                    <option value="Other">✨ Other</option>
                                </>
                            )}
                            {form.type === 'expense' && (
                                <>
                                    <option value="Food">🍔 Food</option>
                                    <option value="Rent">🏠 Rent/Bill</option>
                                    <option value="Transport">🚗 Transport</option>
                                    <option value="Shopping">🛍️ Shopping</option>
                                    <option value="Travel">✈️ Travel</option>
                                    <option value="Other">✨ Other</option>
                                </>
                            )}
                            {form.type === 'investment' && (
                                <>
                                    <option value="SIP">📈 SIP</option>
                                    <option value="Mutual Fund">🏢 Mutual Fund</option>
                                    <option value="Stock">📊 Stock Market</option>
                                    <option value="Gold">🟡 Gold</option>
                                    <option value="Crypto">₿ Crypto</option>
                                </>
                            )}
                        </select>
                    </div>
                    {form.type === 'expense' && (
                        <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-2 block tracking-widest">Need vs Want</label>
                            <select className="w-full p-5 bg-slate-50 dark:bg-slate-800/50 border-0 rounded-[1.5rem] font-bold text-slate-700 dark:text-slate-300 outline-none appearance-none" value={form.tag} onChange={e => setForm({...form, tag: e.target.value})}>
                                <option value="Need">🛡️ Need</option>
                                <option value="Want">🎨 Want</option>
                                <option value="None">None</option>
                            </select>
                        </div>
                    )}
                </div>

                <button type="submit" className="w-full bg-slate-900 text-white p-6 rounded-[2rem] font-black uppercase tracking-[0.2em] shadow-2xl hover:bg-indigo-600 transition-all duration-500 mt-6 transform active:scale-95">
                  {editingId ? 'Update Record' : 'Save Transaction'}
                </button>
              </form>
            </div>
          </div>
        )}
        <Chatbot transactions={transactions} />
      </main>
    </div>
  );
}

export default App;