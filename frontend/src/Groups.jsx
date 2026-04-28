import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Plus, UserPlus, Copy, Trash2, X, Receipt, Check, ChevronLeft, ArrowRightLeft } from 'lucide-react';
import { GlobalContext } from './context/GlobalState';

const Groups = () => {
    const { user } = useContext(GlobalContext);
    const [groups, setGroups] = useState([]);
    const [selectedGroup, setSelectedGroup] = useState(null);
    
    // Modals
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showJoinModal, setShowJoinModal] = useState(false);
    const [showExpenseModal, setShowExpenseModal] = useState(false);
    const [createdCode, setCreatedCode] = useState(null);

    // Forms
    const [createForm, setCreateForm] = useState({ name: '', description: '' });
    const [joinCode, setJoinCode] = useState('');
    const [expenseForm, setExpenseForm] = useState({ description: '', amount: '' });

    // UI state
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        fetchGroups();
    }, []);

    const fetchGroups = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/api/groups', {
                headers: { 'x-auth-token': token }
            });
            setGroups(res.data);
            if (selectedGroup) {
                // Refresh selected group
                fetchGroupDetails(selectedGroup._id);
            }
        } catch (err) {
            console.error('Error fetching groups', err);
        }
    };

    const fetchGroupDetails = async (id) => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`http://localhost:5000/api/groups/${id}`, {
                headers: { 'x-auth-token': token }
            });
            setSelectedGroup(res.data);
        } catch (err) {
            console.error('Error fetching group details', err);
        }
    };

    const handleCreateGroup = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const res = await axios.post('http://localhost:5000/api/groups', createForm, {
                headers: { 'x-auth-token': token }
            });
            setCreatedCode(res.data.code);
            fetchGroups();
            setCreateForm({ name: '', description: '' });
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to create group');
        }
    };

    const handleJoinGroup = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:5000/api/groups/join', { code: joinCode }, {
                headers: { 'x-auth-token': token }
            });
            fetchGroups();
            setShowJoinModal(false);
            setJoinCode('');
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to join group');
        }
    };

    const handleAddExpense = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.post(`http://localhost:5000/api/groups/${selectedGroup._id}/expenses`, expenseForm, {
                headers: { 'x-auth-token': token }
            });
            fetchGroupDetails(selectedGroup._id);
            setShowExpenseModal(false);
            setExpenseForm({ description: '', amount: '' });
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to add expense');
        }
    };

    const handleDeleteGroup = async (id) => {
        if (!window.confirm('Are you sure you want to delete this group?')) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:5000/api/groups/${id}`, {
                headers: { 'x-auth-token': token }
            });
            setSelectedGroup(null);
            fetchGroups();
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to delete group');
        }
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    // --- BALANCES LOGIC ---
    const calculateBalances = () => {
        if (!selectedGroup) return [];
        const balances = {};
        
        selectedGroup.members.forEach(m => {
            balances[m._id] = { user: m, net: 0 };
        });

        selectedGroup.expenses.forEach(exp => {
            const splitAmount = exp.amount / selectedGroup.members.length;
            
            selectedGroup.members.forEach(m => {
                if (m._id === exp.paidBy._id) {
                    balances[m._id].net += (exp.amount - splitAmount);
                } else {
                    balances[m._id].net -= splitAmount;
                }
            });
        });

        return Object.values(balances);
    };

    if (selectedGroup) {
        const balances = calculateBalances();
        const isCreator = selectedGroup.creator === user.id;

        return (
            <div className="animate-in fade-in duration-500">
                <button onClick={() => setSelectedGroup(null)} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 dark:hover:text-white font-bold mb-6 transition-colors">
                    <ChevronLeft size={20} /> Back to Groups
                </button>

                <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 mb-8 bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
                    <div>
                        <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                            {selectedGroup.name} 
                            <span className="text-sm font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 tracking-widest uppercase">Code: {selectedGroup.code}</span>
                        </h2>
                        {selectedGroup.description && <p className="text-slate-500 font-medium mt-2">{selectedGroup.description}</p>}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
                        <button className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-5 py-3 rounded-xl font-bold transition-all hover:bg-emerald-100 dark:hover:bg-emerald-500/20">
                            <Receipt size={18} /> Generate Report
                        </button>
                        <button className="flex items-center gap-2 bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30 px-5 py-3 rounded-xl font-bold transition-all hover:bg-amber-100 dark:hover:bg-amber-500/20">
                            <ArrowRightLeft size={18} /> Settle Up
                        </button>
                        <button onClick={() => setShowExpenseModal(true)} className="flex items-center gap-2 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/30 px-5 py-3 rounded-xl font-bold transition-all hover:bg-rose-100 dark:hover:bg-rose-500/20">
                            <Plus size={18} /> Add an Expense
                        </button>
                        {isCreator && (
                            <button onClick={() => handleDeleteGroup(selectedGroup._id)} className="flex items-center gap-2 bg-white dark:bg-slate-800 text-rose-500 border border-rose-200 dark:border-rose-500/30 px-5 py-3 rounded-xl font-bold transition-all hover:bg-rose-50 dark:hover:bg-rose-500/10">
                                <Trash2 size={18} /> Delete Group
                            </button>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                    {/* Transactions Table */}
                    <div className="xl:col-span-2 bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 p-8 shadow-sm overflow-hidden">
                        <h3 className="text-xl font-black text-slate-800 dark:text-white mb-6">Group Expenses</h3>
                        {selectedGroup.expenses.length === 0 ? (
                            <div className="text-center py-12 text-slate-400 font-bold italic border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-2xl">
                                No expenses added yet.
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] uppercase tracking-widest text-slate-400">
                                            <th className="pb-4 font-black">Date</th>
                                            <th className="pb-4 font-black">Description</th>
                                            <th className="pb-4 font-black">Paid By</th>
                                            <th className="pb-4 font-black text-right">Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {selectedGroup.expenses.slice().reverse().map(exp => (
                                            <tr key={exp._id} className="border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                                                <td className="py-4 text-sm font-bold text-slate-500">{new Date(exp.date).toLocaleDateString()}</td>
                                                <td className="py-4 font-bold text-slate-800 dark:text-slate-200">{exp.description}</td>
                                                <td className="py-4 text-sm font-bold text-slate-600 dark:text-slate-400">
                                                    {exp.paidBy._id === user.id ? 'You' : exp.paidBy.name}
                                                </td>
                                                <td className="py-4 font-black text-slate-800 dark:text-white text-right">₹{exp.amount.toLocaleString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    {/* Members Widget */}
                    <div className="xl:col-span-1 bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 p-8 shadow-sm self-start">
                        <h3 className="text-xl font-black text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                            <Users size={20} className="text-indigo-500" /> Member Balances
                        </h3>
                        <div className="space-y-4">
                            {balances.map(b => (
                                <div key={b.user._id} className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700/50">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-black">
                                            {b.user.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-800 dark:text-slate-200">{b.user._id === user.id ? 'You' : b.user.name}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        {Math.abs(b.net) < 1 ? (
                                            <span className="text-sm font-black text-slate-400">Settled up</span>
                                        ) : b.net > 0 ? (
                                            <span className="text-sm font-black text-emerald-500">Is owed ₹{Math.abs(b.net).toFixed(0)}</span>
                                        ) : (
                                            <span className="text-sm font-black text-rose-500">Owes ₹{Math.abs(b.net).toFixed(0)}</span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Add Expense Modal */}
                <AnimatePresence>
                    {showExpenseModal && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-6 z-[100]">
                            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-white dark:bg-slate-900 p-10 rounded-[3.5rem] shadow-2xl w-full max-w-md border border-slate-100 dark:border-slate-800">
                                <div className="flex justify-between items-center mb-8">
                                    <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Add Group Expense</h3>
                                    <button onClick={() => setShowExpenseModal(false)} className="bg-slate-100 dark:bg-slate-800 p-3 rounded-full text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all"><X size={20} /></button>
                                </div>
                                <form onSubmit={handleAddExpense} className="space-y-6">
                                    <div>
                                        <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-2 block tracking-widest">Description</label>
                                        <input className="w-full p-5 bg-slate-50 dark:bg-slate-800/50 border-0 rounded-[1.5rem] focus:ring-4 ring-rose-500/10 transition-all font-bold text-slate-800 dark:text-slate-200 outline-none" placeholder="Dinner at XYZ" value={expenseForm.description} onChange={e => setExpenseForm({...expenseForm, description: e.target.value})} required />
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-2 block tracking-widest">Amount (Total)</label>
                                        <input type="number" min="1" step="any" className="w-full p-5 bg-slate-50 dark:bg-slate-800/50 border-0 rounded-[1.5rem] focus:ring-4 ring-rose-500/10 transition-all font-bold text-slate-800 dark:text-slate-200 outline-none" placeholder="0.00" value={expenseForm.amount} onChange={e => setExpenseForm({...expenseForm, amount: e.target.value})} required />
                                    </div>
                                    <button type="submit" className="w-full bg-rose-500 text-white p-6 rounded-[2rem] font-black uppercase tracking-widest shadow-xl hover:bg-rose-600 transition-all duration-300 transform active:scale-95">Add Expense</button>
                                </form>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        );
    }

    const createdGroups = groups.filter(g => g.creator === user.id);
    const joinedGroups = groups.filter(g => g.creator !== user.id);

    return (
        <div className="space-y-12 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 bg-white dark:bg-slate-900 p-8 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm">
                <div>
                    <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">Shared Expenses</h2>
                    <p className="text-slate-500 font-medium mt-2">Manage group expenses seamlessly.</p>
                </div>
                <div className="flex gap-3 w-full sm:w-auto">
                    <button onClick={() => setShowJoinModal(true)} className="flex-1 sm:flex-none bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-200 dark:hover:bg-emerald-500/30 transition shadow-sm flex items-center justify-center gap-2">
                        <UserPlus size={18} /> Join Group
                    </button>
                    <button onClick={() => {setShowCreateModal(true); setCreatedCode(null);}} className="flex-1 sm:flex-none bg-indigo-600 text-white px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 transition shadow-xl shadow-indigo-500/30 flex items-center justify-center gap-2">
                        <Plus size={18} /> Create
                    </button>
                </div>
            </div>

            {/* Groups Dashboard */}
            {groups.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 p-16 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm text-center flex flex-col items-center">
                    <div className="w-24 h-24 bg-indigo-50 dark:bg-indigo-500/10 rounded-full flex items-center justify-center text-indigo-500 mb-6">
                        <Users size={40} />
                    </div>
                    <h3 className="text-2xl font-black text-slate-800 dark:text-white mb-2">No Groups Yet</h3>
                    <p className="text-slate-500 font-medium max-w-md">Create a new group to split bills with friends or join an existing one using a code to get started!</p>
                </div>
            ) : (
                <div className="space-y-12">
                    {/* Groups Created by You */}
                    {createdGroups.length > 0 && (
                        <div>
                            <h3 className="font-black text-[11px] uppercase tracking-[0.2em] text-slate-400 mb-6 flex items-center gap-2">Groups You Created <div className="h-px bg-slate-200 dark:bg-slate-800 flex-1"></div></h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {createdGroups.map(group => (
                                    <div key={group._id} onClick={() => { setSelectedGroup(group); fetchGroupDetails(group._id); }} className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-indigo-200 dark:hover:border-indigo-500/30 transition-all cursor-pointer group">
                                        <div className="flex justify-between items-start mb-6">
                                            <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                                                <Users size={24} />
                                            </div>
                                            <button onClick={(e) => { e.stopPropagation(); copyToClipboard(group.code); }} className="p-2 bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-xl transition-colors" title="Copy Group Code">
                                                <Copy size={16} />
                                            </button>
                                        </div>
                                        <h4 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight mb-2">{group.name}</h4>
                                        <p className="text-slate-500 font-medium text-sm line-clamp-2 mb-6">{group.description || 'No description'}</p>
                                        
                                        <div className="flex justify-between items-center pt-6 border-t border-slate-100 dark:border-slate-800 text-[11px] font-black uppercase tracking-widest text-slate-400">
                                            <span>{group.members.length} Members</span>
                                            <span className="text-indigo-500">Code: {group.code}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Groups Joined by You */}
                    {joinedGroups.length > 0 && (
                        <div>
                            <h3 className="font-black text-[11px] uppercase tracking-[0.2em] text-slate-400 mb-6 flex items-center gap-2">Groups You Joined <div className="h-px bg-slate-200 dark:bg-slate-800 flex-1"></div></h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {joinedGroups.map(group => (
                                    <div key={group._id} onClick={() => { setSelectedGroup(group); fetchGroupDetails(group._id); }} className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-emerald-200 dark:hover:border-emerald-500/30 transition-all cursor-pointer group">
                                        <div className="flex justify-between items-start mb-6">
                                            <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                                                <Users size={24} />
                                            </div>
                                            <button onClick={(e) => { e.stopPropagation(); copyToClipboard(group.code); }} className="p-2 bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 rounded-xl transition-colors" title="Copy Group Code">
                                                <Copy size={16} />
                                            </button>
                                        </div>
                                        <h4 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight mb-2">{group.name}</h4>
                                        <p className="text-slate-500 font-medium text-sm line-clamp-2 mb-6">{group.description || 'No description'}</p>
                                        
                                        <div className="flex justify-between items-center pt-6 border-t border-slate-100 dark:border-slate-800 text-[11px] font-black uppercase tracking-widest text-slate-400">
                                            <span>{group.members.length} Members</span>
                                            <span className="text-emerald-500">Code: {group.code}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Modals */}
            <AnimatePresence>
                {/* Create Group Modal */}
                {showCreateModal && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-slate-900/60 backdrop-blur-xl flex items-center justify-center p-6 z-[100]">
                        <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-white dark:bg-slate-900 p-10 rounded-[3.5rem] shadow-2xl w-full max-w-md border border-slate-100 dark:border-slate-800">
                            {createdCode ? (
                                <div className="text-center animate-in zoom-in duration-500">
                                    <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
                                        <Check size={40} />
                                    </div>
                                    <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Group Created Successfully!</h3>
                                    <p className="text-slate-500 font-medium mb-8">Share this code with your friends so they can join.</p>
                                    
                                    <div className="bg-slate-50 dark:bg-slate-800 p-6 rounded-[2rem] mb-8 border border-slate-200 dark:border-slate-700">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Group Code</p>
                                        <h1 className="text-4xl font-black text-indigo-600 tracking-widest">{createdCode}</h1>
                                    </div>
                                    
                                    <button onClick={() => copyToClipboard(createdCode)} className="w-full bg-slate-900 dark:bg-white dark:text-slate-900 text-white p-5 rounded-[2rem] font-black uppercase tracking-widest hover:scale-105 transition-transform flex items-center justify-center gap-2">
                                        {copied ? <Check size={18} /> : <Copy size={18} />} {copied ? 'Copied!' : 'Copy to Clipboard'}
                                    </button>
                                    <button onClick={() => setShowCreateModal(false)} className="w-full mt-4 p-4 text-slate-400 hover:text-slate-800 dark:hover:text-white font-bold transition-colors">Done</button>
                                </div>
                            ) : (
                                <>
                                    <div className="flex justify-between items-center mb-8">
                                        <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Create a Group</h3>
                                        <button onClick={() => setShowCreateModal(false)} className="bg-slate-100 dark:bg-slate-800 p-3 rounded-full text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all"><X size={20} /></button>
                                    </div>
                                    <form onSubmit={handleCreateGroup} className="space-y-6">
                                        <div>
                                            <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-2 block tracking-widest">Group Name</label>
                                            <input className="w-full p-5 bg-slate-50 dark:bg-slate-800/50 border-0 rounded-[1.5rem] focus:ring-4 ring-indigo-500/10 transition-all font-bold text-slate-800 dark:text-slate-200 outline-none" placeholder="E.g. Goa Trip 2026" value={createForm.name} onChange={e => setCreateForm({...createForm, name: e.target.value})} required />
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-2 block tracking-widest">Description (Optional)</label>
                                            <input className="w-full p-5 bg-slate-50 dark:bg-slate-800/50 border-0 rounded-[1.5rem] focus:ring-4 ring-indigo-500/10 transition-all font-bold text-slate-800 dark:text-slate-200 outline-none" placeholder="A short description..." value={createForm.description} onChange={e => setCreateForm({...createForm, description: e.target.value})} />
                                        </div>
                                        <button type="submit" className="w-full bg-indigo-600 text-white p-6 rounded-[2rem] font-black uppercase tracking-widest shadow-xl shadow-indigo-500/30 hover:bg-indigo-700 transition-all duration-300 transform active:scale-95">Create Group</button>
                                    </form>
                                </>
                            )}
                        </motion.div>
                    </motion.div>
                )}

                {/* Join Group Modal */}
                {showJoinModal && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-slate-900/60 backdrop-blur-xl flex items-center justify-center p-6 z-[100]">
                        <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-white dark:bg-slate-900 p-10 rounded-[3.5rem] shadow-2xl w-full max-w-md border border-slate-100 dark:border-slate-800">
                            <div className="flex justify-between items-center mb-8">
                                <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Join a Group</h3>
                                <button onClick={() => setShowJoinModal(false)} className="bg-slate-100 dark:bg-slate-800 p-3 rounded-full text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all"><X size={20} /></button>
                            </div>
                            <form onSubmit={handleJoinGroup} className="space-y-6">
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-2 block tracking-widest">Group Code</label>
                                    <input className="w-full p-5 bg-slate-50 dark:bg-slate-800/50 border-0 rounded-[1.5rem] focus:ring-4 ring-emerald-500/10 transition-all font-black tracking-[0.2em] uppercase text-center text-2xl text-slate-800 dark:text-slate-200 outline-none" placeholder="XXXXXX" maxLength={6} value={joinCode} onChange={e => setJoinCode(e.target.value.toUpperCase())} required />
                                </div>
                                <button type="submit" className="w-full bg-[#10b981] text-white p-6 rounded-[2rem] font-black uppercase tracking-widest shadow-xl shadow-emerald-500/30 hover:bg-emerald-600 transition-all duration-300 transform active:scale-95">Join Group</button>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

        </div>
    );
};

export default Groups;
