import React, { useContext } from 'react';
import { 
  Wallet, TrendingUp, CheckCircle, PieChart, Coins, Users, Tag, 
  Sun, Moon, ArrowRight, Star, ShieldCheck, Activity, BrainCircuit, Monitor
} from 'lucide-react';
import { ThemeContext } from './context/ThemeContext';
import { GlobalContext } from './context/GlobalState';
import { motion, useMotionValue, useTransform } from 'framer-motion';

const Landing = ({ onAuthClick }) => {
  const { theme, setTheme } = useContext(ThemeContext);
  const globalContext = useContext(GlobalContext);
  const user = globalContext ? globalContext.user : null;

  // Card Animation logic
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useTransform(y, [-100, 100], [15, -15]);
  const rotateY = useTransform(x, [-100, 100], [-15, 15]);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    x.set(e.clientX - centerX);
    y.set(e.clientY - centerY);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const toggleTheme = () => {
    if (theme === 'dark') setTheme('light');
    else setTheme('dark');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-500 overflow-hidden relative selection:bg-emerald-500/30">
      
      {/* Background Orbs */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-emerald-500/10 dark:bg-emerald-500/20 rounded-full blur-[150px] mix-blend-multiply dark:mix-blend-screen animate-pulse pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[800px] h-[800px] bg-indigo-500/10 dark:bg-indigo-600/20 rounded-full blur-[150px] mix-blend-multiply dark:mix-blend-screen animate-pulse pointer-events-none" style={{ animationDelay: '2s' }}></div>

      {/* Navigation Bar */}
      <nav className="relative z-50 flex items-center justify-between p-6 md:px-12 lg:px-24">
        <div className="flex items-center gap-3">
          <img src="/logo.jpeg" alt="SpendWise Logo" className="w-10 h-10 object-cover rounded-xl shadow-lg shadow-emerald-500/20" />
          <span className="text-2xl font-black tracking-tighter italic uppercase text-slate-900 dark:text-white">SpendWise</span>
        </div>
        
        <div className="flex items-center gap-6">
          <button 
            onClick={toggleTheme} 
            className="p-2.5 rounded-full bg-white/50 dark:bg-slate-800/50 backdrop-blur-md border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 transition-all shadow-sm"
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          
          <button 
            onClick={onAuthClick}
            className="group flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 text-white font-bold text-sm tracking-wide shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] transition-all"
          >
            Get Started <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 flex flex-col md:flex-row items-center justify-between pt-16 pb-24 px-6 md:px-12 lg:px-24 max-w-7xl mx-auto gap-16">
        
        {/* Left Copy */}
        <div className="flex-1 text-center md:text-left z-20">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-[10px] uppercase tracking-[0.2em] mb-8 shadow-sm">
            <Activity size={14} /> Intelligent Financial Hub
          </div>
          
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-black tracking-tighter mb-8 leading-[1.1] text-slate-900 dark:text-white">
            Take control of your <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-emerald-400 dark:from-emerald-400 dark:to-emerald-300">
               expenses today.
            </span>
          </h1>
          
          <p className="max-w-xl mx-auto md:mx-0 text-lg md:text-xl text-slate-600 dark:text-slate-400 font-medium mb-10 leading-relaxed">
            Track your spending, unleash your saving! Transform expenses into financial freedom. Spendwise empowers you to make informed decisions with intuitive 50/30/20 rule visualization.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center md:justify-start items-center gap-4">
            <button 
              onClick={onAuthClick}
              className="px-10 py-4 w-full md:w-auto rounded-full bg-[#10b981] text-white font-black text-lg hover:-translate-y-1 hover:bg-emerald-400 transition-all duration-300 shadow-[0_10px_40px_rgba(16,185,129,0.4)] group flex items-center justify-center gap-3"
            >
               Start Your Journey <TrendingUp size={22} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            </button>
          </div>
        </div>

        {/* Right Visual (Abstract Dashboard) */}
        <div className="flex-1 relative w-full h-[400px] md:h-[500px] perspective-1000">
           {/* Abstract Phone/Dashboard Plate */}
           <div className="absolute top-[10%] left-0 right-0 md:-right-10 md:left-10 bottom-[10%] rounded-[2.5rem] bg-gradient-to-br from-white/60 to-white/20 dark:from-slate-800/60 dark:to-slate-900/40 backdrop-blur-md border border-white/50 dark:border-white/10 shadow-2xl p-6 flex flex-col gap-4 transform md:rotate-y-[-10deg] md:rotate-x-[5deg] hover:rotate-0 transition-transform duration-700">
              
              {/* Header Header */}
              <div className="flex justify-between items-center mb-2">
                 <div>
                    <h4 className="font-bold text-slate-800 dark:text-white">Dashboard</h4>
                    <p className="text-xs text-slate-500">Welcome back</p>
                 </div>
                 <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center">
                    <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></div>
                 </div>
              </div>

              {/* Main Balance Card */}
              <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-lg relative overflow-hidden">
                 <div className="absolute -right-4 -top-4 w-24 h-24 bg-emerald-500/30 rounded-full blur-xl"></div>
                 <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Total Balance</p>
                 <h2 className="text-4xl font-black mb-4">₹ 1,24,500</h2>
                 <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="w-[60%] bg-emerald-500 h-full rounded-full"></div>
                 </div>
              </div>

              {/* Small Floating Cards */}
              <div className="flex gap-4">
                 <div className="flex-1 bg-white/80 dark:bg-slate-800/80 p-4 rounded-2xl border border-white/20 dark:border-slate-700 flex flex-col items-center justify-center shadow-sm">
                    <PieChart size={24} className="text-indigo-500 mb-2" />
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300">50/30/20 Active</span>
                 </div>
                 <div className="flex-1 bg-emerald-50 dark:bg-emerald-500/10 p-4 rounded-2xl border border-emerald-100 dark:border-emerald-500/20 flex flex-col items-center justify-center shadow-sm">
                    <Coins size={24} className="text-emerald-500 mb-2" />
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">+12% Saving</span>
                 </div>
              </div>

           </div>
           
           {/* Floating elements */}
           <div className="absolute -top-4 right-10 w-16 h-16 bg-yellow-400 rounded-full blur-[2px] shadow-lg animate-float flex items-center justify-center text-yellow-800 font-black text-2xl z-20 shadow-yellow-500/50">₹</div>
           <div className="absolute bottom-10 -left-6 w-12 h-12 bg-indigo-500 rounded-xl rotate-12 blur-[1px] shadow-lg animate-float-delayed flex items-center justify-center text-white z-20 shadow-indigo-500/40"><TrendingUp size={24} /></div>
        </div>
      </main>

      {/* Feature Section: Why SpendWise (6-Card Bento Grid) */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 py-24">
          <div className="mb-16 text-center">
             <h2 className="text-3xl md:text-5xl font-black tracking-tight mb-4 text-slate-900 dark:text-white">Why SpendWise?</h2>
             <p className="text-slate-600 dark:text-slate-400 font-medium text-lg max-w-2xl mx-auto">Everything you need to master your personal economy in one beautiful platform.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[250px] md:auto-rows-[300px]">
             
             {/* Card 1: Easy to Use */}
             <div className="glass-panel p-8 rounded-[2rem] flex flex-col justify-between group hover:scale-[1.02] transition-transform duration-300 md:col-span-1">
                <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30">
                   <CheckCircle size={24} />
                </div>
                <div>
                   <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">Easy to Use</h3>
                   <p className="text-slate-600 dark:text-slate-400 font-medium leading-relaxed">Simple interface to track and stay on top of finances.</p>
                </div>
             </div>

             {/* Card 2: Financial Insights */}
             <div className="glass-panel p-8 rounded-[2rem] flex flex-col justify-between group hover:scale-[1.02] transition-transform duration-300 md:col-span-2 relative overflow-hidden bg-gradient-to-br from-indigo-50 to-white dark:from-slate-900 dark:to-slate-900/60">
                <div className="absolute right-0 top-0 w-64 h-full opacity-10 dark:opacity-20 flex flex-col justify-center gap-4 pr-4">
                     <div className="w-full bg-slate-400 h-2 rounded-full"><div className="w-[50%] bg-indigo-500 h-full rounded-full"></div></div>
                     <div className="w-full bg-slate-400 h-2 rounded-full"><div className="w-[80%] bg-emerald-500 h-full rounded-full"></div></div>
                     <div className="w-full bg-slate-400 h-2 rounded-full"><div className="w-[30%] bg-rose-500 h-full rounded-full"></div></div>
                </div>
                <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-500/20 rounded-xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/30 relative z-10">
                   <PieChart size={24} />
                </div>
                <div className="relative z-10 max-w-sm">
                   <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">Financial Insights</h3>
                   <p className="text-slate-600 dark:text-slate-400 font-medium leading-relaxed">Detailed reports and 50/30/20 rule visualizations to understand spending patterns.</p>
                </div>
             </div>

             {/* Card 3: Daily Tracking */}
             <div className="glass-panel p-8 rounded-[2rem] flex flex-col justify-between group hover:scale-[1.02] transition-transform duration-300 md:col-span-1">
                <div className="w-12 h-12 bg-amber-100 dark:bg-amber-500/20 rounded-xl flex items-center justify-center text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30">
                   <Coins size={24} />
                </div>
                <div>
                   <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">Daily Tracking</h3>
                   <p className="text-slate-600 dark:text-slate-400 font-medium leading-relaxed">Log and categorize daily expenses instantly.</p>
                </div>
             </div>

             {/* Card 4: Group Expenses */}
             <div className="glass-panel p-8 rounded-[2rem] flex flex-col justify-between group hover:scale-[1.02] transition-transform duration-300 md:col-span-1 border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-900/40">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-500/20 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-500/30">
                   <Users size={24} />
                </div>
                <div>
                   <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">Group Expenses</h3>
                   <p className="text-slate-600 dark:text-slate-400 font-medium leading-relaxed">Organize shared costs and settle up easily with friends.</p>
                </div>
             </div>

             {/* Card 5: Smart Categorization */}
             <div className="glass-panel p-8 rounded-[2rem] flex flex-col justify-between group hover:scale-[1.02] transition-transform duration-300 md:col-span-1">
                <div className="w-12 h-12 bg-rose-100 dark:bg-rose-500/20 rounded-xl flex items-center justify-center text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/30">
                   <Tag size={24} />
                </div>
                <div>
                   <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">Smart Categorization</h3>
                   <p className="text-slate-600 dark:text-slate-400 font-medium leading-relaxed">Automatic categorization based on descriptions to save time.</p>
                </div>
             </div>

             {/* Card 6: INVESTMENT TRACKING */}
             <div className="glass-panel p-8 rounded-[2rem] flex flex-col justify-between group hover:scale-[1.02] transition-transform duration-300 md:col-span-3 lg:col-span-3 border-emerald-500/50 bg-gradient-to-r from-emerald-500/5 to-transparent relative overflow-hidden">
                <div className="absolute right-0 bottom-0 text-emerald-500/10 dark:text-emerald-500/5 translate-x-1/4 translate-y-1/4 group-hover:scale-110 transition-transform duration-1000">
                    <TrendingUp size={300} />
                </div>
                <div className="w-12 h-12 bg-emerald-500 text-white rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/30 relative z-10 mb-4 md:mb-0">
                   <TrendingUp size={24} />
                </div>
                <div className="relative z-10 max-w-3xl">
                   <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs font-bold uppercase tracking-widest mb-3">New Feature</div>
                   <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Investment Tracking</h3>
                   <p className="text-slate-600 dark:text-slate-400 font-medium text-lg leading-relaxed">Manage your Portfolio. Track SIPs, Stocks, and Mutual Funds alongside your daily spending to see your total net worth growth.</p>
                </div>
             </div>
          </div>
      </section>

      {/* Future Vision Section */}
      <section className="relative z-20 w-full bg-[#020617] text-slate-50 py-32 overflow-hidden border-t border-slate-800">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-orange-500/10 rounded-full blur-[150px] mix-blend-screen pointer-events-none"></div>
        <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10 flex flex-col lg:flex-row items-center gap-20">
          
          {/* Left: 3D Interactive Card */}
          <div className="flex-1 w-full flex justify-center perspective-1000">
            <motion.div 
              style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              className="relative w-full max-w-[420px] aspect-[1.586/1] rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(99,102,241,0.2)] hover:shadow-[0_30px_60px_rgba(99,102,241,0.3)] transition-shadow duration-500 border border-white/10 group cursor-pointer"
            >
              <img src="/virtual-card-bg.jpeg" alt="SpendWise Virtual Card" className="absolute inset-0 w-full h-full object-cover z-0" />
              
              <div className="absolute inset-0 bg-gradient-to-tr from-black/60 via-transparent to-white/10 z-10"></div>
              
              <div className="absolute inset-0 p-6 flex flex-col justify-between z-20" style={{ transform: "translateZ(30px)" }}>
                <div className="flex justify-between items-start">
                  <span className="text-xl font-black italic tracking-tighter uppercase text-white/90 shadow-sm drop-shadow-md">SpendWise</span>
                  <Wallet size={28} className="text-white/80" />
                </div>
                
                <div className="space-y-4">
                  <div className="flex gap-4 items-center">
                    <div className="w-12 h-8 bg-gradient-to-br from-yellow-200 to-yellow-600 rounded-md shadow-inner border border-yellow-300/50"></div>
                    <Monitor size={20} className="text-white/60 rotate-90" />
                  </div>
                  <div className="font-mono text-2xl tracking-[0.2em] text-white/90 drop-shadow-md tabular-nums">
                    **** **** **** 4209
                  </div>
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-[9px] uppercase tracking-widest text-white/60 mb-1">Card Holder</p>
                      <p className="font-bold tracking-widest text-white/90 drop-shadow-md uppercase">
                        {user?.name ? user.name.toUpperCase() : 'SPENDWISE MEMBER'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] uppercase tracking-widest text-white/60 mb-1">Expires</p>
                      <p className="font-bold tracking-widest text-white/90 drop-shadow-md">02/30</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right: Vision Copy & Bento Grid */}
          <div className="flex-1 w-full">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-orange-500/30 bg-orange-500/10 text-orange-400 font-bold text-[10px] uppercase tracking-[0.2em] mb-6">
              <ShieldCheck size={14} /> The Future Vision
            </div>
            
            <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-6 leading-tight">
              The Card That <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-yellow-500">Enforces Your Budget.</span>
            </h2>
            
            <p className="text-slate-400 text-lg mb-10 leading-relaxed font-medium">
              Top up your SpendWise virtual card at the start of the month. Our AI automatically allocates your funds based on your 50/30/20 goals. If you spend too much on 'Wants,' the card nudges you back to your 'Investment' goals.
            </p>

            {/* Reward System Bento Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
              <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl hover:bg-slate-800 transition-colors duration-300 sm:col-span-2 relative overflow-hidden group">
                 <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity group-hover:scale-110 duration-500 text-orange-500"><TrendingUp size={80} /></div>
                 <div className="flex items-center gap-3 mb-3 relative z-10">
                    <div className="p-2 bg-orange-500/20 text-orange-500 rounded-lg"><TrendingUp size={20} /></div>
                    <h4 className="font-black text-white text-lg">The Ultimate Wealth Builder</h4>
                 </div>
                 <p className="text-slate-400 text-sm leading-relaxed relative z-10">Complete 1 year of consistent investing and receive <span className="text-orange-400 font-bold">7% Extra Interest monthly</span>. The card that rewards discipline.</p>
              </div>
              
              <div className="bg-slate-900/50 border border-slate-800 p-5 rounded-2xl hover:bg-slate-800 transition-colors duration-300">
                 <div className="flex items-center gap-2 mb-2">
                    <Activity size={16} className="text-emerald-400" />
                    <h4 className="font-bold text-white text-sm">6-Month SIP Streak</h4>
                 </div>
                 <p className="text-slate-400 text-xs leading-relaxed">Maintain your SIP for 180 days and unlock a <span className="text-emerald-400 font-bold">3% Bonus Return</span> on your portfolio.</p>
              </div>

              <div className="bg-slate-900/50 border border-slate-800 p-5 rounded-2xl hover:bg-slate-800 transition-colors duration-300">
                 <div className="flex items-center gap-2 mb-2">
                    <PieChart size={16} className="text-indigo-400" />
                    <h4 className="font-bold text-white text-sm">Point-to-Cash Engine</h4>
                 </div>
                 <p className="text-slate-400 text-xs leading-relaxed">Spend ₹100 = 100 Points. 100 Points = ₹1. <span className="text-indigo-400 font-bold tabular-nums">Auto-reinvested</span> into your SIP.</p>
              </div>
            </div>

            <button 
              onClick={onAuthClick}
              className="px-8 py-4 rounded-full bg-slate-900 text-white font-bold tracking-wide border border-slate-700 hover:border-orange-500 hover:bg-slate-800 hover:shadow-[0_0_20px_rgba(249,115,22,0.3)] transition-all duration-300 group flex items-center gap-3"
            >
              Join the Card Waitlist <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform text-orange-500" />
            </button>
            
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 py-24 border-t border-slate-200 dark:border-slate-800/50">
          <div className="mb-16 text-center">
             <h2 className="text-3xl md:text-5xl font-black tracking-tight mb-4 text-slate-900 dark:text-white">What Our Users Say</h2>
          </div>
          
          <div className="flex flex-col md:flex-row gap-6">
             <div className="flex-1 glass-panel p-8 rounded-[2rem] relative">
                 <div className="flex text-yellow-400 mb-4"><Star fill="currentColor" size={16}/><Star fill="currentColor" size={16}/><Star fill="currentColor" size={16}/><Star fill="currentColor" size={16}/><Star fill="currentColor" size={16}/></div>
                 <p className="text-slate-700 dark:text-slate-300 font-medium text-lg leading-relaxed mb-6 italic">
                    "SpendWise <span className="text-[#10b981] font-bold">completely transformed</span> how I look at my money. The 50/30/20 visualization is exactly what I needed."
                 </p>
                 <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-full"></div>
                    <div>
                        <p className="font-bold text-slate-900 dark:text-white text-sm">Sarah Jenkins</p>
                        <p className="text-xs text-slate-500">Freelance Designer</p>
                    </div>
                 </div>
             </div>
             
             <div className="flex-1 glass-panel p-8 rounded-[2rem] relative md:-translate-y-4">
                 <div className="flex text-yellow-400 mb-4"><Star fill="currentColor" size={16}/><Star fill="currentColor" size={16}/><Star fill="currentColor" size={16}/><Star fill="currentColor" size={16}/><Star fill="currentColor" size={16}/></div>
                 <p className="text-slate-700 dark:text-slate-300 font-medium text-lg leading-relaxed mb-6 italic">
                    "An absolute <span className="text-[#10b981] font-bold">game-changer</span> for my portfolio. Managing daily expenses and mutual funds in one place is brilliantly simple."
                 </p>
                 <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-emerald-500 rounded-full"></div>
                    <div>
                        <p className="font-bold text-slate-900 dark:text-white text-sm">Michael Chang</p>
                        <p className="text-xs text-slate-500">Software Engineer</p>
                    </div>
                 </div>
             </div>
             
             <div className="flex-1 glass-panel p-8 rounded-[2rem] relative">
                 <div className="flex text-yellow-400 mb-4"><Star fill="currentColor" size={16}/><Star fill="currentColor" size={16}/><Star fill="currentColor" size={16}/><Star fill="currentColor" size={16}/><Star fill="currentColor" size={16}/></div>
                 <p className="text-slate-700 dark:text-slate-300 font-medium text-lg leading-relaxed mb-6 italic">
                    "The UI design feels so expensive and fast. It's the first time I actually enjoy looking at my monthly budget!"
                 </p>
                 <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-rose-400 to-orange-500 rounded-full"></div>
                    <div>
                        <p className="font-bold text-slate-900 dark:text-white text-sm">Priya Sharma</p>
                        <p className="text-xs text-slate-500">Marketing Lead</p>
                    </div>
                 </div>
             </div>
          </div>
      </section>

      {/* FAQ Section */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 md:px-12 py-24 border-t border-slate-200 dark:border-slate-800/50">
          <div className="mb-16 text-center">
             <h2 className="text-3xl md:text-5xl font-black tracking-tight mb-4 text-slate-900 dark:text-white">Frequently Asked Questions</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white/60 dark:bg-slate-900/40 backdrop-blur-md p-8 rounded-[1.5rem] border border-slate-200/60 dark:border-white/5">
                 <h4 className="font-bold text-lg text-slate-900 dark:text-white mb-2">What is SpendWise?</h4>
                 <p className="text-slate-600 dark:text-slate-400">SpendWise is an intelligent, unified financial hub that tracks your daily expenses, manages your budgets using the 50/30/20 rule, and monitors your long-term investments in one seamless dashboard.</p>
              </div>
              <div className="bg-white/60 dark:bg-slate-900/40 backdrop-blur-md p-8 rounded-[1.5rem] border border-slate-200/60 dark:border-white/5">
                 <h4 className="font-bold text-lg text-slate-900 dark:text-white mb-2">How do I get started?</h4>
                 <p className="text-slate-600 dark:text-slate-400">Simply click the "Get Started" button, create a free account, and immediately start logging your expenses or linking your ongoing investments. It takes less than a minute.</p>
              </div>
              <div className="bg-white/60 dark:bg-slate-900/40 backdrop-blur-md p-8 rounded-[1.5rem] border border-slate-200/60 dark:border-white/5">
                 <h4 className="font-bold text-lg text-slate-900 dark:text-white mb-2">Is my data safe?</h4>
                 <p className="text-slate-600 dark:text-slate-400">Yes! We employ robust industry-standard JWT encryption and store your data securely in an isolated MongoDB cluster. Your privacy is our absolute priority.</p>
              </div>
              <div className="bg-white/60 dark:bg-slate-900/40 backdrop-blur-md p-8 rounded-[1.5rem] border border-slate-200/60 dark:border-white/5">
                 <h4 className="font-bold text-lg text-slate-900 dark:text-white mb-2">Is it free?</h4>
                 <p className="text-slate-600 dark:text-slate-400">The core financial tracking, budgeting, and standard reporting features are 100% free forever. We do not place basic financial well-being behind a paywall.</p>
              </div>
          </div>
      </section>

      {/* Final CTA */}
      <footer className="relative z-10 border-t border-slate-200 dark:border-slate-800/50 bg-slate-100/50 dark:bg-slate-900/50 backdrop-blur-xl">
         <div className="max-w-4xl mx-auto py-24 px-6 text-center">
            <h2 className="text-4xl md:text-6xl font-black tracking-tight mb-8 text-slate-900 dark:text-white">Ready to Take Control?</h2>
            <button 
              onClick={onAuthClick}
              className="px-12 py-5 rounded-full bg-[#10b981] text-white font-black text-lg hover:bg-emerald-400 hover:scale-105 transition-all duration-300 shadow-[0_10px_30px_rgba(16,185,129,0.3)] shadow-emerald-500/20"
            >
               Get Started for Free
            </button>
         </div>
         <div className="border-t border-slate-200 dark:border-slate-800/50 py-8 text-center text-slate-500 text-sm font-bold tracking-widest uppercase">
            © {new Date().getFullYear()} SpendWise Inc. All rights reserved.
         </div>
      </footer>
    </div>
  );
};

export default Landing;
