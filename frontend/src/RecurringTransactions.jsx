import React, { useState } from 'react';
import axios from 'axios';
import { CalendarClock, Plus, X, Trash2, PauseCircle, PlayCircle, RefreshCw } from 'lucide-react';

const RecurringTransactions = ({ recurring, refresh }) => {
  const calculateNextDate = (frequency) => {
    const d = new Date();
    if (frequency === 'weekly') d.setDate(d.getDate() + 7);
    else if (frequency === 'monthly') d.setMonth(d.getMonth() + 1);
    else if (frequency === 'yearly') d.setFullYear(d.getFullYear() + 1);
    return d.toISOString().split('T')[0];
  };

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', amount: '', type: 'expense', category: 'Other', frequency: 'monthly', nextDate: calculateNextDate('monthly') });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/recurring', form);
      setShowForm(false);
      if (refresh) refresh();
      setForm({ title: '', amount: '', type: 'expense', category: 'Other', frequency: 'monthly', nextDate: calculateNextDate('monthly') });
    } catch (err) {
      alert("Error saving recurring transaction");
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    try {
      await axios.put(`http://localhost:5000/api/recurring/${id}`, { status: currentStatus === 'active' ? 'paused' : 'active' });
      if (refresh) refresh();
    } catch (err) { alert("Error toggling status"); }
  };

  const deleteRecurring = async (id) => {
    if (window.confirm("Delete this recurring transaction?")) {
      try {
        await axios.delete(`http://localhost:5000/api/recurring/${id}`);
        if (refresh) refresh();
      } catch (err) { alert("Error deleting"); }
    }
  };

  const monthlyTotal = recurring.filter(r => r.type === 'expense' && r.status === 'active').reduce((acc, curr) => {
     let multiplier = 1;
     if (curr.frequency === 'weekly') multiplier = 4.33;
     if (curr.frequency === 'yearly') multiplier = 1/12;
     return acc + (Number(curr.amount) * multiplier);
  }, 0);

  return (
    <div className="animate-in fade-in duration-500 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
           <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
              <RefreshCw className="text-indigo-500" size={32} /> Recurring
           </h2>
           <p className="text-slate-500 font-bold mt-2">Manage your subscriptions & automated habits.</p>
        </div>
        <button onClick={() => setShowForm(true)} className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-indigo-700 transition shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:shadow-[0_0_30px_rgba(99,102,241,0.5)] flex items-center gap-2">
           <Plus size={18} /> Add New
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         {/* Summary Bento Card */}
         <div className="bg-slate-900 text-white p-8 rounded-[3rem] shadow-2xl relative overflow-hidden group">
            <div className="absolute -right-10 -top-10 w-40 h-40 bg-indigo-500/20 rounded-full blur-3xl group-hover:bg-indigo-500/30 transition-all duration-500"></div>
            <p className="opacity-60 text-[10px] font-black uppercase tracking-[0.3em] mb-4 text-indigo-300">Monthly Obligation</p>
            <h3 className="text-5xl font-black tracking-tighter">₹ {Math.round(monthlyTotal).toLocaleString()}</h3>
            <p className="mt-4 text-sm font-medium text-slate-400">Total active recurring expenses normalized to a monthly basis.</p>
         </div>

         {/* Upcoming Bento Card */}
         <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-8 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <h4 className="font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest text-xs mb-6 flex items-center gap-2"><CalendarClock className="text-indigo-500" size={16} /> Upcoming Reminders</h4>
            {recurring.filter(r => r.status === 'active').sort((a,b) => new Date(a.nextDate) - new Date(b.nextDate)).slice(0, 3).length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-slate-400 italic font-bold">No upcoming transactions.</div>
            ) : (
                <div className="space-y-4">
                   {recurring.filter(r => r.status === 'active').sort((a,b) => new Date(a.nextDate) - new Date(b.nextDate)).slice(0, 3).map(r => {
                      const daysLeft = Math.ceil((new Date(r.nextDate) - new Date()) / (1000 * 60 * 60 * 24));
                      return (
                         <div key={r._id} className="flex justify-between items-center p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50">
                            <div>
                               <p className="font-bold text-slate-800 dark:text-slate-200">{r.title}</p>
                               <p className={`text-[10px] font-black uppercase tracking-widest mt-1 ${daysLeft < 3 ? 'text-rose-500' : 'text-slate-500'}`}>{daysLeft < 0 ? 'Overdue' : `Due in ${daysLeft} days`}</p>
                            </div>
                            <span className="font-black text-slate-800 dark:text-slate-200">₹ {r.amount}</span>
                         </div>
                      );
                   })}
                </div>
            )}
         </div>
      </div>

      <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm">
         <h4 className="font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest text-xs mb-8">All Recurring Items</h4>
         
         {recurring.length === 0 ? (
             <div className="p-12 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2rem] text-slate-400 font-bold">No recurring items configured yet.</div>
         ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 {recurring.map(r => (
                     <div key={r._id} className={`p-6 rounded-3xl border transition-all duration-300 group ${r.status === 'active' ? 'bg-slate-50 dark:bg-slate-800/50 border-indigo-100 dark:border-indigo-500/20 hover:border-indigo-300' : 'bg-slate-100 dark:bg-slate-800 opacity-60 border-slate-200 dark:border-slate-700'}`}>
                         <div className="flex justify-between items-start mb-6">
                            <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${r.type === 'income' ? 'bg-emerald-100 text-emerald-600' : 'bg-indigo-100 text-indigo-600'}`}>
                               {r.type}
                            </div>
                            <div className="flex gap-2">
                               <button onClick={() => toggleStatus(r._id, r.status)} className="p-2 bg-white dark:bg-slate-700 rounded-xl text-slate-400 hover:text-indigo-600 transition shadow-sm" title={r.status === 'active' ? 'Pause' : 'Activate'}>
                                  {r.status === 'active' ? <PauseCircle size={16} /> : <PlayCircle size={16} />}
                               </button>
                               <button onClick={() => deleteRecurring(r._id)} className="p-2 bg-white dark:bg-slate-700 rounded-xl text-slate-400 hover:text-rose-600 transition shadow-sm">
                                  <Trash2 size={16} />
                               </button>
                            </div>
                         </div>
                         <h5 className="text-xl font-black text-slate-800 dark:text-slate-200 mb-1 truncate">{r.title}</h5>
                         <h6 className="text-3xl font-black text-slate-800 dark:text-white mb-4">₹ {r.amount} <span className="text-sm font-bold text-slate-400">/{r.frequency.slice(0,2)}</span></h6>
                         <div className="flex justify-between items-center pt-4 border-t border-slate-200 dark:border-slate-700/50">
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{r.category}</span>
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Next: {new Date(r.nextDate).toLocaleDateString()}</span>
                         </div>
                     </div>
                 ))}
             </div>
         )}
      </div>

      {/* CREATE MODAL */}
      {showForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-6 z-[100]">
          <div className="bg-white dark:bg-slate-900 p-10 rounded-[3rem] shadow-2xl w-full max-w-lg border border-slate-100 dark:border-slate-800 animate-in fade-in zoom-in duration-300">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">New <span className="text-indigo-500">Recurring</span></h3>
              <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-900 dark:hover:text-white transition"><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                 <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-2 block tracking-widest">Description</label>
                 <input className="w-full p-4 bg-slate-50 dark:bg-slate-800 border-0 rounded-2xl focus:ring-2 ring-indigo-500/20 font-bold text-slate-700 dark:text-slate-200 outline-none" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required placeholder="E.g. Netflix Subscription" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                  <div>
                     <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-2 block tracking-widest">Amount (INR)</label>
                     <input type="number" required min="1" step="any" onKeyDown={(e) => ['e', 'E', '+', '-'].includes(e.key) && e.preventDefault()} className="w-full p-4 bg-slate-50 dark:bg-slate-800 border-0 rounded-2xl focus:ring-2 ring-indigo-500/20 font-bold text-slate-700 dark:text-slate-200 outline-none" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} placeholder="0.00" />
                  </div>
                  <div>
                     <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-2 block tracking-widest">Frequency</label>
                     <select className="w-full p-4 bg-slate-50 dark:bg-slate-800 border-0 rounded-2xl focus:ring-2 ring-indigo-500/20 font-bold text-slate-700 dark:text-slate-200 outline-none" value={form.frequency} onChange={e => setForm({...form, frequency: e.target.value, nextDate: calculateNextDate(e.target.value)})}>
                        <option value="weekly">Weekly</option>
                        <option value="monthly">Monthly</option>
                        <option value="yearly">Yearly</option>
                     </select>
                  </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                  <div>
                     <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-2 block tracking-widest">Type</label>
                     <select className="w-full p-4 bg-slate-50 dark:bg-slate-800 border-0 rounded-2xl focus:ring-2 ring-indigo-500/20 font-bold text-slate-700 dark:text-slate-200 outline-none" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                        <option value="expense">Expense</option>
                        <option value="income">Income</option>
                     </select>
                  </div>
                  <div>
                     <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-2 block tracking-widest">Next Date</label>
                     <input type="date" className="w-full p-4 bg-slate-50 dark:bg-slate-800 border-0 rounded-2xl focus:ring-2 ring-indigo-500/20 font-bold text-slate-700 dark:text-slate-200 outline-none" value={form.nextDate} onChange={e => setForm({...form, nextDate: e.target.value})} required />
                  </div>
              </div>
              <button type="submit" className="w-full bg-indigo-600 text-white p-5 rounded-2xl font-black uppercase tracking-[0.2em] shadow-[0_10px_30px_rgba(99,102,241,0.3)] hover:bg-indigo-700 transition-all duration-300 mt-4">Save Recurring</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecurringTransactions;
