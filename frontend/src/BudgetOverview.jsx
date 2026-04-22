import React, { useState, useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Calendar, Wallet, CheckCircle, CreditCard, Info, X, Target } from 'lucide-react';
import axios from 'axios';

const BudgetOverview = ({ transactions, budgets, refresh }) => {
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const currentMonthIdx = new Date().getMonth();
  const [selectedMonth, setSelectedMonth] = useState(months[currentMonthIdx]);
  const [showModal, setShowModal] = useState(false);
  const [budgetForm, setBudgetForm] = useState({ category: 'Overall', limit: '' });
  
  const selectedMonthIdx = months.indexOf(selectedMonth);

  const handleUpdateBudget = async (e) => {
    e.preventDefault();
    try {
        await axios.post('http://localhost:5000/api/budgets', budgetForm);
        setShowModal(false);
        setBudgetForm({ category: 'Overall', limit: '' });
        if (refresh) refresh();
    } catch (err) {
        alert("Error updating budget");
    }
  };

  const monthTransactions = useMemo(() => {
    return transactions.filter(t => {
       const date = new Date(t.date);
       return date.getMonth() === selectedMonthIdx && date.getFullYear() === new Date().getFullYear();
    });
  }, [transactions, selectedMonthIdx]);

  const income = monthTransactions.filter(t => t.type === 'income').reduce((a,c) => a + Number(c.amount), 0);
  const spent = monthTransactions.filter(t => t.type === 'expense').reduce((a,c) => a + Number(c.amount), 0);
  
  const totalBudget = budgets.reduce((a,c) => a + Number(c.limit), 0);
  const remaining = totalBudget - spent;

  const usagePercent = totalBudget > 0 ? Math.min((spent / totalBudget) * 100, 100) : 0;
  
  const ringData = [
     { name: 'Used', value: usagePercent },
     { name: 'Remaining', value: 100 - usagePercent }
  ];
  
  const COLORS = ['#6366f1', '#e2e8f0']; // Indigo for used

  const categoryExpenses = useMemo(() => {
     const expenses = monthTransactions.filter(t => t.type === 'expense');
     const grouped = expenses.reduce((acc, curr) => {
        if (!acc[curr.category]) acc[curr.category] = 0;
        acc[curr.category] += Number(curr.amount);
        return acc;
     }, {});
     return Object.keys(grouped).map(cat => {
         const budgetObj = budgets.find(b => b.category === cat);
         const limit = budgetObj ? budgetObj.limit : 0;
         return { category: cat, amount: grouped[cat], limit };
     }).sort((a,b) => b.amount - a.amount);
  }, [monthTransactions, budgets]);

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in duration-500">
      
      {/* Header & Month Selector */}
      <div className="flex flex-col items-center justify-center space-y-4">
        <h2 className="text-3xl font-black text-indigo-600 tracking-tight">Budget Overview</h2>
        <div className="flex items-center gap-3 bg-white dark:bg-slate-900 border border-indigo-100 shadow-sm px-4 py-2 rounded-xl text-indigo-500 font-bold text-sm cursor-pointer hover:border-indigo-300 transition relative group">
           <Calendar size={16} />
           <select className="appearance-none bg-transparent outline-none cursor-pointer text-indigo-600 pr-4" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)}>
             {months.map(m => <option key={m} value={m}>{m}</option>)}
           </select>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800 p-10 flex flex-col items-center space-y-12">
        {/* Ring Chart */}
        <div className="text-center w-full relative h-64 flex flex-col justify-center items-center">
            <h3 className="text-sm font-black text-slate-900 dark:text-white tracking-widest absolute top-0 z-10 w-full text-center">Budget Usage</h3>
            <div className="w-64 h-64 relative mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie data={ringData} cx="50%" cy="50%" innerRadius={80} outerRadius={105} startAngle={90} endAngle={-270} dataKey="value" stroke="none" cornerRadius={12}>
                        {ringData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index]} />
                        ))}
                    </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-4xl font-black text-slate-800 dark:text-slate-200 tracking-tighter">{Math.round(usagePercent)}%</span>
              </div>
            </div>
        </div>

        {/* 3 Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
            <div className="border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                <div className="flex justify-between items-center mb-4">
                    <span className="text-xs font-black text-emerald-600 tracking-widest uppercase">Income</span>
                    <Wallet size={16} className="text-emerald-500" />
                </div>
                <span className="text-2xl font-black text-emerald-600 tracking-tighter">₹ {income.toLocaleString()}</span>
            </div>
            
            <div onClick={() => setShowModal(true)} className="border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-sm flex flex-col justify-between cursor-pointer hover:border-indigo-300 transition group relative overflow-hidden">
                <div className="absolute inset-0 bg-indigo-50/0 group-hover:bg-indigo-50/50 dark:group-hover:bg-indigo-900/10 transition-colors pointer-events-none"></div>
                <div className="flex justify-between items-center mb-4">
                    <span className="text-xs font-black text-indigo-600 tracking-widest uppercase">Budget</span>
                    <Target size={16} className="text-indigo-500 group-hover:scale-110 transition-transform" />
                </div>
                <span className="text-2xl font-black text-indigo-600 tracking-tighter">₹ {totalBudget.toLocaleString()}</span>
            </div>

            <div className="border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                <div className="flex justify-between items-center mb-4">
                    <span className="text-xs font-black text-slate-600 tracking-widest uppercase">Remaining</span>
                    <CreditCard size={16} className="text-slate-500" />
                </div>
                <span className={`text-2xl font-black tracking-tighter ${remaining < 0 ? 'text-rose-500' : 'text-slate-600'}`}>₹ {remaining.toLocaleString()}</span>
            </div>
        </div>
      </div>

      {/* Categories Breakdown */}
      <div className="flex flex-col items-center w-full">
        {categoryExpenses.length === 0 ? (
            <div className="border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-sm max-w-lg w-full flex items-start gap-4 text-slate-600 bg-white dark:bg-slate-900">
                <Info size={20} className="text-slate-800 dark:text-slate-200 shrink-0 mt-1" />
                <div>
                   <p className="font-bold text-sm text-slate-900 dark:text-white mb-1">No Categories</p>
                   <p className="text-xs text-slate-500 leading-relaxed font-medium">There are no categories with non-zero amounts. Start adding expenses to see categories here!</p>
                </div>
            </div>
        ) : (
            <div className="w-full bg-white dark:bg-slate-900 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
               <div className="p-8 text-center bg-slate-50 dark:bg-slate-800/50"><h4 className="font-bold text-slate-500 uppercase tracking-widest text-xs">Expense Categories Breakdown</h4></div>
               {categoryExpenses.map(c => {
                   const pct = totalBudget > 0 ? Math.min((c.amount / totalBudget)*100, 100) : 0;
                   return (
                     <div key={c.category} className="p-6 flex flex-col gap-3 group bg-white dark:bg-slate-900 hover:bg-slate-50 dark:bg-slate-800/50 transition-colors">
                        <div className="flex justify-between items-center">
                            <span className="font-black text-slate-800 dark:text-slate-200">{c.category}</span>
                            <span className="font-black text-slate-700 dark:text-slate-300">₹{c.amount.toLocaleString()}</span>
                        </div>
                        <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden"><div className={`h-full bg-indigo-500 rounded-full transition-all duration-1000`} style={{width: `${pct}%`}}></div></div>
                     </div>
                   );
               })}
            </div>
        )}
      </div>
      
      <div className="h-10"></div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-6 z-[100]">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-2xl w-full max-w-sm animate-in fade-in zoom-in duration-300 border border-slate-100 dark:border-slate-800">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Set a new <span className="text-emerald-500">Budget</span></h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-900 dark:hover:text-white transition"><X size={20} /></button>
            </div>
            
            <form onSubmit={handleUpdateBudget} className="space-y-6">
              <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-2 block tracking-widest">Budget Amount</label>
                  <input type="number" required min="1" className="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-emerald-500/30 rounded-2xl focus:ring-2 ring-emerald-500/50 transition-all font-black text-indigo-600 dark:text-indigo-400 text-lg outline-none" placeholder="0" value={budgetForm.limit} onChange={e => setBudgetForm({...budgetForm, limit: e.target.value})} />
              </div>

              <div className="flex justify-end pt-2">
                 <button type="submit" className="border-2 border-emerald-500 text-emerald-600 dark:text-emerald-500 px-6 py-3 rounded-2xl font-bold hover:bg-emerald-500 hover:text-white transition-all transform active:scale-95 text-sm w-full sm:w-auto">Update Budget</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BudgetOverview;
