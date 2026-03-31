import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Landing from './components/Landing';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import EventDetail from './components/EventDetail';
import Pricing from './components/Pricing';
import ClientPortal from './components/ClientPortal';
import UpgradeScreen from './components/UpgradeScreen';
import { CurrencyProvider } from './components/CurrencyContext';
import AIAssistant from './components/AIAssistant';
import './App.css';

const API = process.env.REACT_APP_BACKEND_URL;

export const AuthContext = createContext(null);
export const ThemeContext = createContext(null);
export const useAuth = () => useContext(AuthContext);
export const useTheme = () => useContext(ThemeContext);

export const api = {
  get: async (path) => {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API}${path}`, { headers: { 'Authorization': `Bearer ${token}` } });
    if (!res.ok) throw new Error((await res.json()).detail || 'Request failed');
    return res.json();
  },
  post: async (path, data) => {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error((await res.json()).detail || 'Request failed');
    return res.json();
  },
  put: async (path, data) => {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API}${path}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error((await res.json()).detail || 'Request failed');
    return res.json();
  },
  del: async (path) => {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API}${path}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } });
    if (!res.ok) throw new Error((await res.json()).detail || 'Request failed');
    return res.json();
  },
  patch: async (path, data) => {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API}${path}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error((await res.json()).detail || 'Request failed');
    return res.json();
  }
};

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(t => t === 'light' ? 'dark' : 'light');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      api.get('/api/auth/me').then(u => setUser(u)).catch(() => localStorage.removeItem('token')).finally(() => setLoading(false));
    } else { setLoading(false); }
  }, []);

  const login = (token, userData) => { localStorage.setItem('token', token); setUser(userData); };
  const logout = () => { localStorage.removeItem('token'); setUser(null); };

  // Trial expired check: if user had a trial and it expired, their tier becomes 'starter'
  const trialExpired = user && user.trial_ends_at && new Date(user.trial_ends_at) < new Date() && user.tier === 'starter';

  if (loading) return <div className="flex items-center justify-center h-screen" style={{ background: 'var(--bg)' }}><div className="ec-loader" /></div>;

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <AuthContext.Provider value={{ user, login, logout, setUser }}>
        <CurrencyProvider>
        <Router>
          <Toaster position="top-right" toastOptions={{ style: { fontFamily: 'var(--font)', borderRadius: '10px', background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', fontSize: '14px' } }} />
          <Routes>
            <Route path="/" element={user ? <Navigate to="/dashboard" /> : <Landing />} />
            <Route path="/auth" element={user ? <Navigate to="/dashboard" /> : <Auth />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/upgrade" element={user ? <UpgradeScreen /> : <Navigate to="/auth" />} />
            <Route path="/portal/:token" element={<ClientPortal />} />
            <Route path="/dashboard" element={user ? (trialExpired ? <Navigate to="/upgrade" /> : <Dashboard />) : <Navigate to="/auth" />} />
            <Route path="/event/:eventId/*" element={user ? (trialExpired ? <Navigate to="/upgrade" /> : <EventDetail />) : <Navigate to="/auth" />} />
          </Routes>
          {user && !trialExpired && <AIAssistant />}
        </Router>
        </CurrencyProvider>
      </AuthContext.Provider>
    </ThemeContext.Provider>
  );
}

export default App;
