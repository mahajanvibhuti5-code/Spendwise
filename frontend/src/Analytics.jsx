import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

// High-end Color Palette
const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];
const RATIO_COLORS = ['#4f46e5', '#fbbf24', '#10b981']; // Indigo (Needs), Amber (Wants), Emerald (Savings)

const Analytics = ({ transactions }) => {
  
  // 1. CALCULATE 50/30/20 RULE DATA
  const needsTotal = transactions.filter(t => t.type === 'expense' && t.tag === 'Need').reduce((a, b) => a + Number(b.amount), 0);
  const wantsTotal = transactions.filter(t => t.type === 'expense' && t.tag === 'Want').reduce((a, b) => a + Number(b.amount), 0);
  const investments = transactions.filter(t => t.type === 'investment');
  const savingsTotal = investments.reduce((a, b) => a + Number(b.amount), 0);
  const totalFinancials = needsTotal + wantsTotal + savingsTotal;

  const ratioData = [
    { name: 'Needs (Target 50%)', value: needsTotal },
    { name: 'Wants (Target 30%)', value: wantsTotal },
    { name: 'Savings (Target 20%)', value: savingsTotal },
  ];

  // 2. CALCULATE SPENDING BY CATEGORY (Donut Chart)
  const expenseData = transactions.filter(t => t.type === 'expense').reduce((acc, curr) => {
    const found = acc.find(item => item.name === curr.category);
    if (found) found.value += Number(curr.amount);
    else acc.push({ name: curr.category, value: Number(curr.amount) });
    return acc;
  }, []);

  // 3. CALCULATE INVESTMENT PORTFOLIO (Bar Chart)
  const investmentData = investments.reduce((acc, curr) => {
    const found = acc.find(item => item.name === curr.type);
    if (found) found.value += Number(curr.amount);
    else acc.push({ name: curr.type, value: Number(curr.amount) });
    return acc;
  }, []);

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      
      {/* SECTION 1: 50/30/20 FINANCIAL HEALTH ANALYSIS */}
      <div className="bg-white dark:bg-slate-900 p-10 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
            <div>
                <h3 className="text-2xl font-black text-slate-800 dark:text-slate-200 tracking-tight">Need vs. Want Analysis</h3>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mt-2">The 50/30/20 Financial Health Rule</p>
            </div>
            <div className="flex gap-6 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-3xl border border-slate-100 dark:border-slate-800">
                <div className="text-center px-2 border-r border-slate-200 dark:border-slate-700">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Needs</p>
                    <p className="font-black text-indigo-600 text-lg">{totalFinancials ? Math.round((needsTotal/totalFinancials)*100) : 0}%</p>
                </div>
                <div className="text-center px-2 border-r border-slate-200 dark:border-slate-700">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Wants</p>
                    <p className="font-black text-amber-500 text-lg">{totalFinancials ? Math.round((wantsTotal/totalFinancials)*100) : 0}%</p>
                </div>
                <div className="text-center px-2">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Savings</p>
                    <p className="font-black text-emerald-500 text-lg">{totalFinancials ? Math.round((savingsTotal/totalFinancials)*100) : 0}%</p>
                </div>
            </div>
        </div>

        <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ratioData} layout="vertical" margin={{ left: 30, right: 30 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} fontSize={11} width={130} fontWeight="900" stroke="#64748b" />
                    <Tooltip cursor={{fill: '#f8fafc'}} />
                    <Bar dataKey="value" radius={[0, 12, 12, 0]} barSize={35}>
                        {ratioData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={RATIO_COLORS[index % RATIO_COLORS.length]} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
        
        <div className="mt-8 p-6 bg-indigo-50 rounded-3xl border border-indigo-100">
            <p className="text-[11px] text-indigo-900 leading-relaxed font-medium italic">
                <strong>Insight:</strong> For optimal financial freedom, your <strong>Needs</strong> should be ≤ 50%, <strong>Wants</strong> ≤ 30%, and <strong>Savings/Investments</strong> ≥ 20%. 
                Adjust your Lifestyle spending to grow your Savings bar!
            </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        
        {/* SECTION 2: SPENDING BY CATEGORY (DONUT) */}
        <div className="bg-white dark:bg-slate-900 p-10 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-8">Expense Breakdown</h3>
          <div className="h-72">
            {expenseData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie data={expenseData} innerRadius={75} outerRadius={105} paddingAngle={8} dataKey="value" stroke="none">
                    {expenseData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                    </Pie>
                    <Tooltip cornerRadius={12} />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
                </ResponsiveContainer>
            ) : <div className="flex items-center justify-center h-full text-slate-300 italic text-sm">No expenses found.</div>}
          </div>
        </div>

        {/* SECTION 3: INVESTMENT PORTFOLIO DISTRIBUTION (BAR) */}
        <div className="bg-white dark:bg-slate-900 p-10 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-8">Asset Distribution</h3>
          <div className="h-72">
            {investmentData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={investmentData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={10} fontWeight="900" stroke="#94a3b8" tickMargin={10} />
                  <YAxis axisLine={false} tickLine={false} fontSize={10} fontWeight="900" stroke="#94a3b8" />
                  <Tooltip cursor={{fill: '#f8fafc'}} cornerRadius={12} />
                  <Bar dataKey="value" fill="#6366f1" radius={[10, 10, 0, 0]} barSize={45} />
                </BarChart>
              </ResponsiveContainer>
            ) : <div className="flex items-center justify-center h-full text-slate-300 italic text-sm">No investments found.</div>}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Analytics;