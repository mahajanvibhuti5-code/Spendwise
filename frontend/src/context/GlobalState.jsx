import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const GlobalContext = createContext();

export const GlobalProvider = ({ children }) => {
    const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [transactions, setTransactions] = useState([]);
    const [budgets, setBudgets] = useState([]);
    const [goals, setGoals] = useState([]);
    const [recurring, setRecurring] = useState([]);

    // Setup Axios Interceptor to inject Token
    useEffect(() => {
        const interceptor = axios.interceptors.request.use(config => {
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
            return config;
        });
        return () => axios.interceptors.request.eject(interceptor);
    }, [token]);

    const fetchData = async () => {
        if (!user || !token) return;
        try {
            const [resT, resB, resG, resR] = await Promise.all([
                axios.get('http://localhost:5000/api/transactions'),
                axios.get('http://localhost:5000/api/budgets'),
                axios.get('http://localhost:5000/api/goals'),
                axios.get('http://localhost:5000/api/recurring')
            ]);
            setTransactions(resT.data);
            setBudgets(resB.data);
            setGoals(resG.data);
            setRecurring(resR.data);
        } catch (err) {
            console.error("Fetch Error", err);
            if (err.response?.status === 401 || err.response?.status === 400) {
                logout();
            }
        }
    };

    useEffect(() => {
        fetchData();
    }, [user, token]);

    const login = (userData, authToken) => {
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('token', authToken);
        setUser(userData);
        setToken(authToken);
    };

    const logout = () => {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        setUser(null);
        setToken(null);
        setTransactions([]);
        setBudgets([]);
        setGoals([]);
        setRecurring([]);
    };

    return (
        <GlobalContext.Provider value={{
            user, token, transactions, budgets, goals, recurring,
            login, logout, fetchData
        }}>
            {children}
        </GlobalContext.Provider>
    );
};
