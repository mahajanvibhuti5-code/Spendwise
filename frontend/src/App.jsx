import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { IndianRupee, Plus, Trash2, Edit2, Wallet, PieChart as ChartIcon, LayoutDashboard, LogOut, ArrowUpCircle, ArrowDownCircle, TrendingUp, X, Clock, Calendar, RefreshCcw } from 'lucide-react';
import Analytics from './Analytics';
import Auth from './Auth';
import SavingsGoals from './SavingsGoals';
import Investments from './Investments';

function App() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [goals, setGoals] = useState([]);
  const [investments, setInvestments] = useState([]);
  
  const [view, setView] = useState('dashboard'); // dashboard, analytics, investments
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [rollover, setRollover] = useState(false);
  
  // FORM STATE - Includes the new 'tag' field for Need vs Want
  const [form, setForm] = useState({ title: '', amount: '', category: 'Food', type: 'expense', tag: 'Need' });

  useEffect(() => { if (user) fetchData(); }, [user]);

  const fetchData = async () => {
    try {
      const [resT, resB, resG, resI] = await Promise.all([
        axios.get('http://localhost:5000/api/expenses'),
        axios.get('http://localhost:5000/api/budgets'),
        axios.get('http://localhost:5000/api/goals'),
        axios.get('http://localhost:5000/api/investments')
      ]);
      setTransactions(resT.data);
      setBudgets(resB.data);
      setGoals(resG.data);
      setInvestments(resI.data);
    } catch (err) { console.error("Fetch Error", err); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
        if (editingId) {
            await axios.put(`http://localhost:5000/api/expenses/${editingId}`, form);
        } else {
            await axios.post('http://localhost:5000/api/expenses', form);
        }
        setForm({ title: '', amount: '', category: 'Food', type: 'expense', tag: 'Need' });
        setEditingId(null);
        setShowForm(false);
        fetchData();
    } catch (err) { alert("Error saving transaction"); }
  };

  const deleteTransaction = async (id) => {
    if (window.confirm("Delete this transaction?")) {
      try {
        await axios.delete(`http://localhost:5000/api/expenses/${id}`);
        fetchData();
      } catch (err) { alert("Error deleting transaction"); }
    }
  };

  // --- Financial Calculations ---
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((a, c) => a + Number(c.amount), 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((a, c) => a + Number(c.amount), 0);
  const totalInvested = investments.reduce((a, c) => a + Number(c.amount), 0);
  const balance = (totalIncome - totalExpense) + (rollover ? 5000 : 0);

  if (!user) return <Auth setUser={setUser} />;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans">
      
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-slate-900 text-white p-6 shrink-0 flex flex-col justify-between min-h-screen shadow-2xl">
        <div>
          <div className="flex items-center gap-3 mb-12">
            <div className="bg-indigo-500 p-2.5 rounded-2xl shadow-lg shadow-indigo-500/20"><Wallet size={24} /></div>
            <h1 className="text-2xl font-black tracking-tighter italic uppercase text-indigo-400">SpendWise</h1>
          </div>
          <nav className="space-y-3">
            <button onClick={() => setView('dashboard')} className={`w-full flex items-center gap-3 p-4 rounded-2xl transition-all duration-300 ${view === 'dashboard' ? 'bg-indigo-600 shadow-xl shadow-indigo-500/20' : 'hover:bg-slate-800 opacity-60'}`}>
              <LayoutDashboard size={20} /> <span className="font-bold">Dashboard</span>
            </button>
            <button onClick={() => setView('analytics')} className={`w-full flex items-center gap-3 p-4 rounded-2xl transition-all duration-300 ${view === 'analytics' ? 'bg-indigo-600 shadow-xl shadow-indigo-500/20' : 'hover:bg-slate-800 opacity-60'}`}>
              <ChartIcon size={20} /> <span className="font-bold">Analytics</span>
            </button>
            <button onClick={() => setView('investments')} className={`w-full flex items-center gap-3 p-4 rounded-2xl transition-all duration-300 ${view === 'investments' ? 'bg-indigo-600 shadow-xl shadow-indigo-500/20' : 'hover:bg-slate-800 opacity-60'}`}>
              <TrendingUp size={20} /> <span className="font-bold">Investments</span>
            </button>
          </nav>
        </div>
        <div className="mt-10 border-t border-slate-800 pt-8">
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-4">Account: {user.name}</p>
          <button onClick={() => {localStorage.clear(); setUser(null);}} className="w-full text-rose-400 flex items-center justify-center gap-2 p-3 rounded-xl border border-rose-400/20 hover:bg-rose-500 hover:text-white transition-all font-bold text-sm"><LogOut size={16} /> Logout</button>
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-12 overflow-y-auto">
        
        {view === 'dashboard' ? (
          <>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-10">
              <h2 className="text-4xl font-black text-slate-900 tracking-tight">Financial Hub</h2>
              <div className="flex gap-3 w-full sm:w-auto">
                <button onClick={() => {setForm({title:'', amount:'', category:'Salary', type:'income', tag:'Need'}); setEditingId(null); setShowForm(true);}} className="flex-1 bg-emerald-100 text-emerald-700 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-200 transition">+ Income</button>
                <button onClick={() => {setForm({title:'', amount:'', category:'Food', type:'expense', tag:'Need'}); setEditingId(null); setShowForm(true);}} className="flex-1 bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition">+ Expense</button>
              </div>
            </div>

            {/* Bento-Style Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
              <div className="bg-slate-900 text-white p-8 rounded-[3rem] shadow-2xl relative overflow-hidden group">
                <div className="absolute -right-4 -top-4 bg-indigo-500/20 w-32 h-32 rounded-full blur-3xl group-hover:bg-indigo-500/40 transition-all duration-500"></div>
                <p className="opacity-40 text-[10px] font-black uppercase tracking-[0.3em] mb-3 text-indigo-300">Net Balance</p>
                <h3 className="text-4xl font-black tracking-tighter">₹ {balance.toLocaleString()}</h3>
                <button onClick={() => setRollover(!rollover)} className="mt-4 flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-indigo-400 hover:text-white transition-colors">
                  <RefreshCcw size={12} /> {rollover ? "Surplus Rolled Over" : "Apply Rollover"}
                </button>
              </div>
              <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100 flex flex-col justify-between">
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">Monthly Income</p>
                <h3 className="text-3xl font-black text-emerald-500 tracking-tighter">₹ {totalIncome.toLocaleString()}</h3>
              </div>
              <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100 flex flex-col justify-between">
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">Expenses</p>
                <h3 className="text-3xl font-black text-rose-500 tracking-tighter">₹ {totalExpense.toLocaleString()}</h3>
              </div>
              <div className="bg-indigo-50 p-8 rounded-[3rem] border border-indigo-100 flex flex-col justify-between">
                <p className="text-indigo-400 text-[10px] font-black uppercase tracking-widest mb-1">Investments</p>
                <h3 className="text-3xl font-black text-indigo-600 tracking-tighter">₹ {totalInvested.toLocaleString()}</h3>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              <div className="lg:col-span-2 space-y-12">
                {/* Budget Bars Section */}
                <div className="bg-white p-10 rounded-[3.5rem] border border-slate-100 shadow-sm">
                  <h4 className="font-black text-[11px] uppercase tracking-[0.2em] text-slate-400 mb-8 flex items-center gap-2">Budget Limits <div className="h-px bg-slate-100 flex-1"></div></h4>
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

                {/* Transactions with FIX: Pencil/Trash visible on hover */}
                <div className="space-y-6">
                   <h4 className="font-black text-slate-800 flex items-center gap-2 mb-4 tracking-tight text-xl"><Clock size={22} className="text-indigo-500" /> Recent Activity</h4>
                   {transactions.length === 0 ? (
                       <div className="p-16 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-200 text-slate-400 font-bold italic">No records found. Start by adding a transaction.</div>
                   ) : (
                       transactions.slice(0, 8).map(t => (
                        <div key={t._id} className="bg-white p-6 rounded-[2.5rem] flex justify-between items-center border border-slate-50 group transition-all duration-300 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-500/5">
                          <div className="flex items-center gap-5">
                            <div className={`p-4 rounded-2xl ${t.type === 'income' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                              {t.type === 'income' ? <ArrowUpCircle size={24} /> : <ArrowDownCircle size={24} />}
                            </div>
                            <div>
                                <p className="font-bold text-slate-800 text-lg">{t.title}</p>
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.category}</span>
                                    <span className={`text-[9px] font-black px-2 py-0.5 rounded-md ${t.tag === 'Need' ? 'bg-indigo-50 text-indigo-500' : 'bg-amber-50 text-amber-500'}`}>{t.tag || 'Need'}</span>
                                </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-8">
                            <span className={`font-black text-xl ${t.type === 'income' ? 'text-emerald-500' : 'text-slate-800'}`}>
                                {t.type === 'income' ? '+' : '-'} ₹{Number(t.amount).toLocaleString()}
                            </span>
                            
                            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-4 group-hover:translate-x-0">
                                <button onClick={() => { setForm(t); setEditingId(t._id); setShowForm(true); }} className="p-2.5 text-slate-300 hover:text-indigo-500 hover:bg-indigo-50 rounded-xl transition-all"><Edit2 size={18} /></button>
                                <button onClick={() => deleteTransaction(t._id)} className="p-2.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"><Trash2 size={18} /></button>
                            </div>
                          </div>
                        </div>
                      ))
                   )}
                </div>
              </div>

              {/* Right Side Widgets */}
              <div className="lg:col-span-1 space-y-8">
                <SavingsGoals goals={goals} refresh={fetchData} />
                
                {/* Recurring Bills Widget */}
                <div className="bg-slate-900 p-8 rounded-[3rem] text-white shadow-2xl relative overflow-hidden">
                    <Calendar className="absolute -right-4 -bottom-4 opacity-5" size={120} />
                    <h4 className="font-black text-xs uppercase tracking-[0.2em] mb-6 flex items-center gap-2 text-indigo-400">Recurring Bills</h4>
                    <div className="space-y-4">
                        {transactions.filter(t => t.category === 'Rent' || t.title.toLowerCase().includes('bill')).slice(0,3).map(bill => (
                            <div key={bill._id} className="flex justify-between items-center bg-white/5 p-4 rounded-2xl border border-white/5 backdrop-blur-sm">
                                <span className="text-sm font-bold opacity-80">{bill.title}</span>
                                <span className="text-sm font-black text-indigo-400">₹{Number(bill.amount).toLocaleString()}</span>
                            </div>
                        ))}
                    </div>
                </div>
              </div>
            </div>
          </>
        ) : view === 'analytics' ? (
          <Analytics transactions={transactions} investments={investments} />
        ) : (
          <Investments data={investments} refresh={fetchData} />
        )}

        {/* --- GLOBAL TRANSACTION MODAL --- */}
        {showForm && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-6 z-[100]">
            <div className="bg-white p-10 rounded-[3.5rem] shadow-2xl w-full max-w-lg animate-in fade-in zoom-in duration-300">
              <div className="flex justify-between items-center mb-10">
                <div>
                    <h4 className="text-3xl font-black text-slate-900 tracking-tight">{editingId ? 'Update' : 'New'} Transaction</h4>
                    <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">Transaction type: {form.type}</p>
                </div>
                <button onClick={() => setShowForm(false)} className="bg-slate-100 p-3 rounded-full text-slate-400 hover:text-slate-900 transition-all"><X size={24} /></button>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-2 block tracking-widest">Description</label>
                    <input className="w-full p-5 bg-slate-50 border-0 rounded-[1.5rem] focus:ring-4 ring-indigo-500/10 transition-all font-bold text-slate-800" placeholder="E.g. Monthly Internet Bill" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
                </div>
                
                <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-2 block tracking-widest">Amount (INR)</label>
                    <input type="number" className="w-full p-5 bg-slate-50 border-0 rounded-[1.5rem] focus:ring-4 ring-indigo-500/10 transition-all font-bold text-slate-800" placeholder="0.00" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} required />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-2 block tracking-widest">Category</label>
                        <select className="w-full p-5 bg-slate-50 border-0 rounded-[1.5rem] font-bold text-slate-700 appearance-none" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                            <option value="Food">🍔 Food</option>
                            <option value="Salary">💰 Salary</option>
                            <option value="Rent">🏠 Rent/Bill</option>
                            <option value="Transport">🚗 Transport</option>
                            <option value="Shopping">🛍️ Shopping</option>
                        </select>
                    </div>
                    {form.type === 'expense' && (
                        <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-2 block tracking-widest">Need vs Want</label>
                            <select className="w-full p-5 bg-slate-50 border-0 rounded-[1.5rem] font-bold text-slate-700 appearance-none" value={form.tag} onChange={e => setForm({...form, tag: e.target.value})}>
                                <option value="Need">🛡️ Need</option>
                                <option value="Want">🎨 Want</option>
                            </select>
                        </div>
                    )}
                </div>

                <button type="submit" className="w-full bg-slate-900 text-white p-6 rounded-[2rem] font-black uppercase tracking-[0.2em] shadow-2xl hover:bg-indigo-600 transition-all duration-500 mt-6 transform active:scale-95">
                  {editingId ? 'Update Record' : 'Add to Wallet'}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;