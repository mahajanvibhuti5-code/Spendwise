import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const MonthlyMoneyMeters = ({ transactions }) => {
  const data = useMemo(() => {
     const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
     const currentYear = new Date().getFullYear();
     const result = months.map(m => ({ month: m, Income: 0, Expense: 0, Investment: 0 }));
     
     transactions.forEach(t => {
        const d = new Date(t.date);
        if (d.getFullYear() === currentYear) {
           const mapped = result[d.getMonth()];
           if (t.type === 'income') mapped.Income += Number(t.amount);
           if (t.type === 'expense') mapped.Expense += Number(t.amount);
           if (t.type === 'investment') mapped.Investment += Number(t.amount);
        }
     });
     return result;
  }, [transactions]);

  return (
    <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800 min-h-[500px] flex flex-col justify-center animate-in zoom-in duration-500">
        <div className="h-96 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 700}} dy={15} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 700}} dx={-10} />
                    <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                    <Legend wrapperStyle={{paddingTop: '20px'}} />
                    <Bar dataKey="Income" fill="#10b981" radius={[4, 4, 0, 0]} barSize={12} />
                    <Bar dataKey="Expense" fill="#f43f5e" radius={[4, 4, 0, 0]} barSize={12} />
                    <Bar dataKey="Investment" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={12} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    </div>
  );
};

export default MonthlyMoneyMeters;
