import React, { useState } from 'react';
import axios from 'axios';
import { Wallet } from 'lucide-react';

const Auth = ({ setUser }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = isLogin ? 'login' : 'register';
    try {
      const res = await axios.post(`http://localhost:5000/api/auth/${url}`, formData);
      if (isLogin) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        setUser(res.data.user);
      } else {
        alert("Account created! Please login.");
        setIsLogin(true);
      }
    } catch (err) { alert("Error: " + err.response.data); }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-indigo-600 p-3 rounded-2xl text-white mb-4 shadow-lg shadow-indigo-200">
            <Wallet size={32} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800">SpendWise</h2>
          <p className="text-slate-500">{isLogin ? 'Welcome back!' : 'Create your account'}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <input 
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-indigo-500" 
              placeholder="Name" 
              onChange={e => setFormData({...formData, name: e.target.value})} 
            />
          )}
          <input 
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-indigo-500" 
            placeholder="Email" 
            type="email"
            onChange={e => setFormData({...formData, email: e.target.value})} 
          />
          <input 
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-indigo-500" 
            placeholder="Password" 
            type="password"
            onChange={e => setFormData({...formData, password: e.target.value})} 
          />
          <button className="w-full bg-indigo-600 text-white p-4 rounded-2xl font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-100">
            {isLogin ? 'Login' : 'Sign Up'}
          </button>
        </form>

        <p className="text-center mt-6 text-slate-500">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button onClick={() => setIsLogin(!isLogin)} className="text-indigo-600 font-bold underline">
            {isLogin ? 'Sign Up' : 'Login'}
          </button>
        </p>
      </div>
    </div>
  );
};

export default Auth;