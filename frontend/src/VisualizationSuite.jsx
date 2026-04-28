import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, AreaChart, Area, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend 
} from 'recharts';

const VisualizationSuite = ({ transactions }) => {
  const [activeTab, setActiveTab] = useState('daily'); // 'daily', 'monthly', 'flow', 'footprint'

  // Data Processing
  const { dailyData, totalDailySpend } = useMemo(() => {
    const dataMap = new Map();
    let total = 0;
    
    // Sort transactions by date ascending
    const sorted = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    sorted.forEach(t => {
      if (t.type === 'expense') {
        const dateObj = new Date(t.date);
        const day = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        
        if (!dataMap.has(day)) {
          dataMap.set(day, { name: day, spend: 0 });
        }
        dataMap.get(day).spend += Number(t.amount);
        total += Number(t.amount);
      }
    });

    return { 
        dailyData: Array.from(dataMap.values()).slice(-14), // Show last 14 days of expenses to prevent crowding
        totalDailySpend: total 
    };
  }, [transactions]);

  const monthlyData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();
    const result = months.map(m => ({ month: m, income: 0, expense: 0, investment: 0 }));
    
    transactions.forEach(t => {
      const d = new Date(t.date);
      if (d.getFullYear() === currentYear) {
        const monthIndex = d.getMonth();
        if (t.type === 'income') result[monthIndex].income += Number(t.amount);
        if (t.type === 'expense') result[monthIndex].expense += Number(t.amount);
        if (t.type === 'investment') result[monthIndex].investment += Number(t.amount);
      }
    });
    
    return result;
  }, [transactions]);

  // Tab Navigation Styles
  const TabButton = ({ id, label }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`px-6 py-3 rounded-full font-bold text-sm transition-all duration-300 ${
        activeTab === id 
          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-md' 
          : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-8 rounded-[3rem] shadow-sm border border-slate-200/60 dark:border-slate-800/60 flex flex-col min-h-[600px] animate-in fade-in duration-500">
      
      {/* Header & Tabs */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center mb-10 gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-2">Transactions</h2>
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-bold uppercase tracking-widest border border-indigo-100 dark:border-indigo-500/20">
            {activeTab === 'daily' ? 'Daily Money Meters' : activeTab === 'monthly' ? 'Monthly Money Meters' : activeTab === 'flow' ? 'Financial Flow' : 'Financial Footprint'}
          </div>
        </div>
        
        <div className="flex flex-wrap p-1 bg-slate-50 dark:bg-slate-950/50 rounded-full border border-slate-200 dark:border-slate-800">
          <TabButton id="daily" label="Daily Meters" />
          <TabButton id="monthly" label="Monthly Meters" />
          <TabButton id="flow" label="Financial Flow" />
          <TabButton id="footprint" label="Financial Footprint" />
        </div>
      </div>

      {/* Dynamic Content */}
      <div className="flex-1 flex flex-col relative w-full h-full min-h-[400px]">
        
        {/* VIEW 1: Daily Money Meters */}
        {activeTab === 'daily' && (
          <div className="flex flex-col h-full animate-in zoom-in-95 duration-500">
            <div className="mb-8">
              <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-1">Total Spend</p>
              <h3 className="text-5xl font-black tabular-nums tracking-tighter text-slate-900 dark:text-white">
                ₹ {totalDailySpend.toLocaleString()}
              </h3>
            </div>
            <div className="w-full h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" strokeOpacity={0.5} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12, fontWeight: 600}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12, fontWeight: 600}} tickFormatter={(value) => `₹${value}`} />
                  <Tooltip 
                    cursor={{fill: 'rgba(99, 102, 241, 0.05)'}} 
                    contentStyle={{borderRadius: '1rem', border: 'none', boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)', padding: '12px 20px', fontWeight: 'bold'}}
                    formatter={(value) => [`₹ ${value.toLocaleString()}`, 'Spend']}
                  />
                  <Bar dataKey="spend" fill="#4f46e5" radius={[10, 10, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* VIEW 4: Monthly Money Meters */}
        {activeTab === 'monthly' && (
          <div className="flex flex-col h-full animate-in zoom-in-95 duration-500">
            <div className="mb-6">
              <p className="text-slate-500 font-medium">Monthly breakdown of all transaction types</p>
            </div>
            <div className="w-full h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" strokeOpacity={0.5} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12, fontWeight: 600}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12, fontWeight: 600}} tickFormatter={(value) => `₹${value >= 1000 ? (value/1000)+'k' : value}`} />
                  <Tooltip 
                    cursor={{fill: 'rgba(99, 102, 241, 0.05)'}} 
                    contentStyle={{borderRadius: '1rem', border: 'none', boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)', padding: '12px 20px', fontWeight: 'bold'}}
                    formatter={(value) => [`₹ ${value.toLocaleString()}`]}
                  />
                  <Legend wrapperStyle={{paddingTop: '20px'}} />
                  <Bar dataKey="income" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} barSize={12} />
                  <Bar dataKey="expense" name="Expense" fill="#f43f5e" radius={[4, 4, 0, 0]} barSize={12} />
                  <Bar dataKey="investment" name="Investment" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={12} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* VIEW 2: Financial Flow */}
        {activeTab === 'flow' && (
          <div className="flex flex-col h-full animate-in zoom-in-95 duration-500">
            <div className="mb-6">
              <p className="text-slate-500 font-medium">Monthly comparison of income and expenses</p>
            </div>
            <div className="w-full h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" strokeOpacity={0.5} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12, fontWeight: 600}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12, fontWeight: 600}} tickFormatter={(value) => `₹${value >= 1000 ? (value/1000)+'k' : value}`} />
                  <Tooltip 
                    contentStyle={{borderRadius: '1rem', border: 'none', boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)', padding: '12px 20px', fontWeight: 'bold'}}
                    formatter={(value) => [`₹ ${value.toLocaleString()}`]}
                  />
                  <Legend wrapperStyle={{paddingTop: '20px'}} />
                  <Area type="monotone" dataKey="income" name="Income Trend" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorIncome)" />
                  <Area type="monotone" dataKey="expense" name="Expense Trend" stroke="#f43f5e" strokeWidth={3} fillOpacity={1} fill="url(#colorExpense)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* VIEW 3: Financial Footprint */}
        {activeTab === 'footprint' && (
          <div className="flex flex-col h-full animate-in zoom-in-95 duration-500">
            <div className="mb-2">
              <p className="text-slate-500 font-medium">Seasonal analysis of your financial habits</p>
            </div>
            <div className="w-full h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={monthlyData}>
                  <PolarGrid stroke="#e2e8f0" strokeDasharray="3 3" />
                  <PolarAngleAxis dataKey="month" tick={{fill: '#64748b', fontSize: 12, fontWeight: 700}} />
                  <PolarRadiusAxis angle={30} domain={[0, 'auto']} tick={{fill: '#94a3b8', fontSize: 10}} />
                  <Tooltip 
                    contentStyle={{borderRadius: '1rem', border: 'none', boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)'}}
                    formatter={(value) => [`₹ ${value.toLocaleString()}`]}
                  />
                  <Legend wrapperStyle={{paddingTop: '20px'}} />
                  <Radar name="Income" dataKey="income" stroke="#10b981" strokeWidth={2} fill="#10b981" fillOpacity={0.3} />
                  <Radar name="Expense" dataKey="expense" stroke="#f43f5e" strokeWidth={2} fill="#f43f5e" fillOpacity={0.3} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default VisualizationSuite;
