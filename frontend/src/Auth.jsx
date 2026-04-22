import React, { useState, useContext } from 'react';
import axios from 'axios';
import { Wallet, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { GlobalContext } from './context/GlobalState';
import { GoogleLogin } from '@react-oauth/google';

const Auth = ({ onBack }) => {
  const { login } = useContext(GlobalContext);
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isLogin) {
      if (!/^[a-zA-Z\s]+$/.test(formData.name) || formData.name.trim() === '') {
        alert("Profile name must contain only letters.");
        return;
      }
    }
    
    const emailPrefix = formData.email.split('@')[0];
    if (!formData.email.toLowerCase().endsWith('@gmail.com') || !/[a-zA-Z]/.test(emailPrefix) || !/[0-9]/.test(emailPrefix)) {
      alert("Email must end with @gmail.com and contain both letters and numbers.");
      return;
    }

    const pwd = formData.password;
    const letterCount = (pwd.match(/[a-zA-Z]/g) || []).length;
    const hasCapital = /[A-Z]/.test(pwd);
    const hasSpecial = /[^A-Za-z0-9]/.test(pwd);
    const hasNumber = /[0-9]/.test(pwd);

    if (pwd.length < 8 || letterCount < 2 || !hasCapital || !hasSpecial || !hasNumber) {
      alert("Password must be at least 8 characters, contain at least 2 letters (1 uppercase), 1 number, and 1 special character.");
      return;
    }

    const url = isLogin ? 'login' : 'register';
    try {
      const res = await axios.post(`http://localhost:5000/api/auth/${url}`, formData);
      if (isLogin) {
        login(res.data.user, res.data.token);
      } else {
        alert("Account created! Please login.");
        setIsLogin(true);
      }
    } catch (err) { alert("Error: " + (err.response?.data || err.message)); }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
      try {
          const res = await axios.post('http://localhost:5000/api/auth/google', { token: credentialResponse.credential });
          login(res.data.user, res.data.token);
      } catch (err) {
          alert("Google Error: " + (err.response?.data || err.message));
      }
  };

  const handleGoogleError = () => {
      alert("Google Sign In was unsuccessful. Make sure your CLIENT_ID is valid.");
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors duration-500 flex flex-col items-center justify-center p-4 relative">
      {onBack && (
        <button onClick={onBack} className="absolute top-6 left-6 md:top-10 md:left-10 flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition font-bold bg-white dark:bg-slate-900 px-4 py-3 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
            <ArrowLeft size={20} /> Home
        </button>
      )}
      <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-xl w-full max-w-md mt-16 md:mt-0 border border-transparent dark:border-slate-800">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-indigo-600 p-3 rounded-2xl text-white mb-4 shadow-lg shadow-indigo-200 dark:shadow-indigo-500/20">
            <Wallet size={32} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white tracking-tight">SpendWise</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium">{isLogin ? 'Welcome back!' : 'Create your account'}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {!isLogin && (
            <input 
              className="w-full p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 rounded-2xl focus:ring-2 focus:ring-indigo-500/50 outline-none font-bold text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 transition-all" 
              placeholder="Name" 
              onChange={e => setFormData({...formData, name: e.target.value})} 
            />
          )}
          <input 
            className="w-full p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 rounded-2xl focus:ring-2 focus:ring-indigo-500/50 outline-none font-bold text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 transition-all" 
            placeholder="Email" 
            type="email"
            onChange={e => setFormData({...formData, email: e.target.value})} 
          />
          <div className="relative w-full">
            <input 
              className="w-full p-4 pr-12 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 rounded-2xl focus:ring-2 focus:ring-indigo-500/50 outline-none font-bold text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 transition-all" 
              placeholder="Password" 
              type={showPassword ? "text" : "password"}
              onChange={e => setFormData({...formData, password: e.target.value})} 
            />
            <button 
              type="button" 
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-indigo-500 transition-colors"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          <button className="w-full bg-indigo-600 text-white p-4 rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-700 transition shadow-lg shadow-indigo-100 dark:shadow-indigo-500/20 active:scale-[0.98]">
            {isLogin ? 'Login' : 'Sign Up'}
          </button>
        </form>

        <div className="flex items-center my-6 before:flex-1 before:border-t before:border-slate-200 dark:before:border-slate-700/50 after:flex-1 after:border-t after:border-slate-200 dark:after:border-slate-700/50">
            <span className="px-4 text-xs font-bold text-slate-400 uppercase tracking-widest">or</span>
        </div>

        <div className="flex justify-center">
            <GoogleLogin 
                onSuccess={handleGoogleSuccess} 
                onError={handleGoogleError} 
                shape="pill"
                size="large"
                theme="outline"
                text="continue_with"
                width="100%"
            />
        </div>

        <p className="text-center mt-6 text-slate-500 dark:text-slate-400 font-medium text-sm">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button onClick={() => setIsLogin(!isLogin)} className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline">
            {isLogin ? 'Sign Up' : 'Login'}
          </button>
        </p>
      </div>
    </div>
  );
};

export default Auth;




