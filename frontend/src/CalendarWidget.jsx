import React, { useState } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

const CalendarWidget = ({ transactions = [] }) => {
  const [selectedDate, setSelectedDate] = useState(new Date());

  const tileContent = ({ date, view }) => {
    if (view === 'month') {
      const dayTransactions = transactions.filter(t => {
         const tDate = new Date(t.date);
         return tDate.getDate() === date.getDate() && tDate.getMonth() === date.getMonth() && tDate.getFullYear() === date.getFullYear();
      });

      const hasIncome = dayTransactions.some(t => t.type === 'income');
      const hasExpense = dayTransactions.some(t => t.type === 'expense' || t.type === 'investment');

      if (!hasIncome && !hasExpense) return null;

      return (
        <div className="flex gap-0.5 absolute bottom-1.5 left-1/2 -translate-x-1/2">
           {hasIncome && <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.8)]"></div>}
           {hasExpense && <div className="w-1.5 h-1.5 rounded-full bg-rose-500 shadow-[0_0_5px_rgba(244,63,94,0.8)]"></div>}
        </div>
      );
    }
    return null;
  };

  const selectedTransactions = transactions.filter(t => {
     const tDate = new Date(t.date);
     return tDate.getDate() === selectedDate.getDate() && tDate.getMonth() === selectedDate.getMonth() && tDate.getFullYear() === selectedDate.getFullYear();
  });

  return (
    <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800 animate-in fade-in zoom-in duration-500">
       <div className="mb-6">
          <h2 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">Financial Scheduler</h2>
          <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest">Plan Your Wealth</p>
       </div>

       {/* react-calendar component */}
       <div className="mb-8 p-4 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none"></div>
          <Calendar
            onChange={setSelectedDate}
            value={selectedDate}
            tileContent={tileContent}
            next2Label={null}
            prev2Label={null}
            formatShortWeekday={(locale, date) => ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'][date.getDay()]}
            className="relative z-10"
          />
       </div>

       {/* Detailed List */}
       <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
         <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">{selectedDate.toDateString()} Activity</h5>
         {selectedTransactions.length === 0 ? (
             <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-3xl border border-slate-100 dark:border-slate-700/50 flex flex-col items-center justify-center text-center">
                 <div className="w-10 h-10 bg-slate-200 dark:bg-slate-700 rounded-full mb-3 flex items-center justify-center text-slate-400 font-bold opacity-50">/</div>
                 <p className="text-xs font-black text-slate-400 uppercase tracking-widest">No Activity Recorded</p>
             </div>
         ) : (
             <div className="space-y-3 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
                 {selectedTransactions.map(t => (
                     <div key={t._id} className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700/50 hover:border-indigo-200 dark:hover:border-indigo-500/30 transition-colors group">
                         <div className="flex items-center gap-3">
                             <div className={`p-2.5 rounded-xl ${t.type === 'income' ? 'bg-emerald-100/50 text-emerald-600' : t.type === 'expense' ? 'bg-slate-200/50 text-slate-600 dark:bg-slate-700 dark:text-slate-300' : 'bg-indigo-100/50 text-indigo-600'}`}>
                                 <div className={`w-1.5 h-1.5 rounded-full bg-current ${t.type === 'income' ? 'shadow-[0_0_5px_currentColor]' : ''}`}></div>
                             </div>
                             <div>
                               <p className="font-bold text-slate-700 dark:text-slate-200 text-xs truncate max-w-[120px]">{t.title}</p>
                               <p className="text-[9px] font-black tracking-widest uppercase text-slate-400">{t.category}</p>
                             </div>
                         </div>
                         <span className={`font-black text-sm ${t.type === 'income' ? 'text-emerald-500' : t.type === 'expense' ? 'text-slate-800 dark:text-slate-200' : 'text-indigo-500'}`}>
                             {t.type === 'income' ? '+' : '-'}₹{t.amount}
                         </span>
                     </div>
                 ))}
             </div>
         )}
      </div>
    </div>
  );
};

export default CalendarWidget;
