import React, { useState } from 'react';
import { TrendingUp, Plus, Trash2, IndianRupee } from 'lucide-react';
import axios from 'axios';

const Investments = ({ transactions, refresh }) => {
  const [form, setForm] = useState({ title: '', amount: '', category: 'Mutual Fund', type: 'investment', tag: 'None' });

  const data = transactions.filter(t => t.type === 'investment');

  const handleSubmit = async (e) => {
    e.preventDefault();
    await axios.post('http://localhost:5000/api/transactions', form);
    setForm({ title: '', amount: '', category: 'Mutual Fund', type: 'investment', tag: 'None' });
    refresh();
  };

  const deleteInv = async (id) => {
    await axios.delete(`http://localhost:5000/api/transactions/${id}`);
    refresh();
  };

  const total = data.reduce((a, c) => a + Number(c.amount), 0);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-indigo-600 p-10 rounded-[3rem] text-white shadow-xl relative overflow-hidden">
        <TrendingUp className="absolute right-10 bottom-10 opacity-10" size={150} />
        <p className="text-indigo-200 font-bold uppercase tracking-widest text-xs mb-2">Total Portfolio Value</p>
        <h2 className="text-5xl font-black tracking-tighter">₹ {total.toLocaleString()}</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800 h-fit">
          <h4 className="font-bold mb-6 dark:text-white">Add Asset</h4>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input className="w-full p-4 bg-slate-50 dark:bg-slate-800/50 border-0 rounded-2xl font-medium dark:text-white text-slate-800 placeholder:text-slate-400 dark:placeholder:text-slate-500" placeholder="E.g. HDFC Bluechip" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
            <input type="number" className="w-full p-4 bg-slate-50 dark:bg-slate-800/50 border-0 rounded-2xl font-medium dark:text-white text-slate-800 placeholder:text-slate-400 dark:placeholder:text-slate-500" placeholder="Amount (₹)" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} required />
            <select className="w-full p-4 bg-slate-50 dark:bg-slate-800/50 border-0 rounded-2xl font-medium dark:text-white text-slate-800" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                <option value="SIP">📈 SIP</option>
                <option value="Mutual Fund">🏢 Mutual Fund</option>
                <option value="Stock">📊 Stock Market</option>
                <option value="Gold">🟡 Gold</option>
                <option value="Crypto">₿ Crypto</option>
            </select>
            <button className="w-full bg-slate-900 text-white p-4 rounded-2xl font-black uppercase tracking-widest text-xs mt-4">Add to Portfolio</button>
          </form>
        </div>

        {/* List */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <h4 className="font-bold dark:text-white">Portfolio Assets</h4>
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
            {data.length === 0 ? (
                <div className="p-8 text-center text-slate-400 font-bold italic">No assets added yet.</div>
            ) : (
                data.map(inv => (
                  <div key={inv._id} className="p-6 flex justify-between items-center group bg-white dark:bg-slate-900 hover:bg-slate-50 dark:bg-slate-800/50 transition-colors duration-300 relative">
                    <div className="flex items-center gap-5">
                      <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl text-indigo-500 transition-transform duration-300 group-hover:scale-110"><IndianRupee size={20}/></div>
                      <div>
                          <p className="font-bold text-slate-800 dark:text-slate-200">{inv.title}</p>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{inv.category}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6 text-right pr-2">
                      <div>
                          <p className="font-black text-lg text-indigo-500">₹{Number(inv.amount).toLocaleString()}</p>
                          {inv.date && <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">{new Date(inv.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>}
                      </div>
                      <div className="opacity-0 group-hover:opacity-100 transition duration-300 absolute right-6">
                          <button onClick={() => deleteInv(inv._id)} className="p-2 bg-white dark:bg-slate-900 text-slate-400 hover:text-rose-500 border border-slate-200 dark:border-slate-700 hover:border-rose-500 rounded-lg transition shadow-sm"><Trash2 size={16}/></button>
                      </div>
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Investments;