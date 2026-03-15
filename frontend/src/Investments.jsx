import React, { useState } from 'react';
import { TrendingUp, Plus, Trash2, IndianRupee } from 'lucide-react';
import axios from 'axios';

const Investments = ({ data, refresh }) => {
  const [form, setForm] = useState({ title: '', amount: '', type: 'Mutual Fund' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await axios.post('http://localhost:5000/api/investments', form);
    setForm({ title: '', amount: '', type: 'Mutual Fund' });
    refresh();
  };

  const deleteInv = async (id) => {
    await axios.delete(`http://localhost:5000/api/investments/${id}`);
    refresh();
  };

  const total = data.reduce((a, c) => a + Number(c.amount), 0);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-indigo-600 p-10 rounded-[3rem] text-white shadow-xl shadow-indigo-100 relative overflow-hidden">
        <TrendingUp className="absolute right-10 bottom-10 opacity-10" size={150} />
        <p className="text-indigo-200 font-bold uppercase tracking-widest text-xs mb-2">Total Portfolio Value</p>
        <h2 className="text-5xl font-black tracking-tighter">₹ {total.toLocaleString()}</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 h-fit">
          <h4 className="font-bold mb-6">Add Asset</h4>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input className="w-full p-4 bg-slate-50 border-0 rounded-2xl" placeholder="E.g. HDFC Bluechip" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
            <input type="number" className="w-full p-4 bg-slate-50 border-0 rounded-2xl" placeholder="Amount (₹)" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} required />
            <select className="w-full p-4 bg-slate-50 border-0 rounded-2xl" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                <option value="SIP">📈 SIP</option>
                <option value="Mutual Fund">🏢 Mutual Fund</option>
                <option value="Stock">📊 Stock Market</option>
                <option value="Gold">🟡 Gold</option>
                <option value="Crypto">₿ Crypto</option>
            </select>
            <button className="w-full bg-slate-900 text-white p-4 rounded-2xl font-black uppercase tracking-widest text-xs">Add to Portfolio</button>
          </form>
        </div>

        {/* List */}
        <div className="lg:col-span-2 space-y-4">
          <h4 className="font-bold">Portfolio Assets</h4>
          {data.map(inv => (
            <div key={inv._id} className="bg-white p-6 rounded-3xl flex justify-between items-center shadow-sm border border-slate-50 group transition hover:border-indigo-200">
              <div className="flex items-center gap-4">
                <div className="bg-indigo-50 p-3 rounded-2xl text-indigo-600"><IndianRupee size={20}/></div>
                <div>
                    <p className="font-bold text-slate-800">{inv.title}</p>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{inv.type}</p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <p className="font-black text-lg">₹{Number(inv.amount).toLocaleString()}</p>
                <button onClick={() => deleteInv(inv._id)} className="text-slate-200 hover:text-rose-500 transition opacity-0 group-hover:opacity-100"><Trash2 size={18}/></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Investments;