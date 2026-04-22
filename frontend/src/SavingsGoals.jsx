import React, { useState } from 'react';
import { Target, Trash2, PlusCircle, Plus, X, IndianRupee } from 'lucide-react';
import axios from 'axios';

const SavingsGoals = ({ goals, refresh }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [newGoal, setNewGoal] = useState({ title: '', target: '', current: 0 });

  // 1. ADD NEW GOAL
  const handleAddGoal = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/goals', newGoal);
      setNewGoal({ title: '', target: '', current: 0 });
      setShowAdd(false);
      refresh(); // Updates the UI instantly
    } catch (err) {
      alert("Error adding goal");
    }
  };

  // 2. UPDATE PROGRESS
  const updateProgress = async (goal) => {
    const amount = prompt(`How much did you save for ${goal.title} today? (₹)`);
    if (!amount || isNaN(amount)) return;
    
    const newTotal = Number(goal.current) + Number(amount);
    try {
      await axios.put(`http://localhost:5000/api/goals/${goal._id}`, { current: newTotal });
      refresh();
    } catch (err) { alert("Error updating progress"); }
  };

  // 3. DELETE GOAL
  const deleteGoal = async (id) => {
    if (window.confirm("Delete this savings goal?")) {
      try {
        await axios.delete(`http://localhost:5000/api/goals/${id}`);
        refresh();
      } catch (err) { alert("Error deleting goal"); }
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800">
      <div className="flex justify-between items-center mb-6">
        <h4 className="text-xl font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
          <Target className="text-indigo-600" /> Savings
        </h4>
        <button 
          onClick={() => setShowAdd(!showAdd)} 
          className="p-2 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-600 hover:text-white transition-all"
        >
          {showAdd ? <X size={18} /> : <Plus size={18} />}
        </button>
      </div>

      {/* QUICK ADD GOAL FORM */}
      {showAdd && (
        <form onSubmit={handleAddGoal} className="mb-8 p-5 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-slate-100 dark:border-slate-800 space-y-3 animate-in fade-in slide-in-from-top-4 duration-300">
          <input 
            className="w-full p-3 bg-white dark:bg-slate-900 border-0 rounded-xl text-sm font-medium focus:ring-2 ring-indigo-500"
            placeholder="Goal Title (e.g. New iPhone)"
            value={newGoal.title}
            onChange={e => setNewGoal({...newGoal, title: e.target.value})}
            required
          />
          <input 
            type="number"
            className="w-full p-3 bg-white dark:bg-slate-900 border-0 rounded-xl text-sm font-medium focus:ring-2 ring-indigo-500"
            placeholder="Target Amount (₹)"
            value={newGoal.target}
            onChange={e => setNewGoal({...newGoal, target: e.target.value})}
            required
          />
          <button type="submit" className="w-full bg-indigo-600 text-white p-3 rounded-xl font-bold text-xs uppercase tracking-widest shadow-lg">
            Create Goal
          </button>
        </form>
      )}

      {/* GOALS LIST */}
      <div className="space-y-5">
        {goals.length === 0 ? (
          <p className="text-center text-slate-400 text-xs py-4 italic">No savings goals yet.</p>
        ) : (
          goals.map(goal => {
            const percent = Math.min(Math.round((goal.current / goal.target) * 100), 100);
            return (
              <div key={goal._id} className="group relative">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold text-slate-700 dark:text-slate-300 text-sm">{goal.title}</span>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <button onClick={() => updateProgress(goal)} className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-600 hover:text-white transition shadow-sm">
                      <PlusCircle size={14} />
                    </button>
                    <button onClick={() => deleteGoal(goal._id)} className="p-1.5 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-600 hover:text-white transition shadow-sm">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-indigo-600 h-full transition-all duration-1000 shadow-[0_0_10px_rgba(79,70,229,0.3)]" 
                    style={{ width: `${percent}%` }}
                  ></div>
                </div>
                <div className="flex justify-between mt-2">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    ₹{Number(goal.current).toLocaleString()} / ₹{Number(goal.target).toLocaleString()}
                  </span>
                  <span className="text-[10px] font-black text-indigo-600">{percent}%</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default SavingsGoals;