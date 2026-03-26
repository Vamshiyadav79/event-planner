import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Landing from './components/Landing';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import EventDetail from './components/EventDetail';
import './App.css';

const API = process.env.REACT_APP_BACKEND_URL;

export const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const api = {
  get: async (path) => {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API}${path}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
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
    const res = await fetch(`${API}${path}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) throw new Error((await res.json()).detail || 'Request failed');
    return res.json();
  }
};

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      api.get('/api/auth/me')
        .then(u => setUser(u))
        .catch(() => localStorage.removeItem('token'))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = (token, userData) => {
    localStorage.setItem('token', token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#F9F8F6' }}>
        <div className="loader" />
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      <Router>
        <Toaster position="top-right" toastOptions={{
          style: { fontFamily: 'Manrope', borderRadius: '12px', background: '#1B3C35', color: '#fff' }
        }} />
        <Routes>
          <Route path="/" element={user ? <Navigate to="/dashboard" /> : <Landing />} />
          <Route path="/auth" element={user ? <Navigate to="/dashboard" /> : <Auth />} />
          <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/auth" />} />
          <Route path="/event/:eventId/*" element={user ? <EventDetail /> : <Navigate to="/auth" />} />
        </Routes>
      </Router>
    </AuthContext.Provider>
  );
}

export default App;
