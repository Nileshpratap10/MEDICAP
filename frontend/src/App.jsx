import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import ChatInterface from './components/ChatInterface';
import Sidebar from './components/Sidebar';
import Auth from './components/Auth';
import { Activity, LogOut } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_BASE || '/api';

// Add token to all requests
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function MainApp() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return (saved && saved !== 'undefined') ? JSON.parse(saved) : null;
  });
  const [userId] = useState(user?.id || 'guest');
  const [patientContext, setPatientContext] = useState({
    name: 'John Smith',
    disease: 'Parkinson’s disease',
    location: 'Toronto, Canada',
    additionalQuery: ''
  });
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    const initSession = async () => {
      try {
        await axios.post(`${API_BASE}/chat/session`, { userId, patientContext });
      } catch (err) {
        console.error('Session Init Error:', err);
      }
    };
    initSession();
  }, [userId, patientContext, user]);

  const sendMessage = async (text) => {
    setLoading(true);
    const userMsg = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);

    try {
      const res = await axios.post(`${API_BASE}/chat/message`, { userId, message: text });
      setMessages(res.data.sessionMessages);
    } catch (err) {
      console.error('Chat Error:', err);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'Error communicating with the research engine. Please ensure the backend is reachable.' 
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  return (
    <div className="app-layout">
      {/* Dynamic Background */}
      <div className="aurora-container">
        <div className="aurora-orb orb-1"></div>
        <div className="aurora-orb orb-2"></div>
        <div className="aurora-orb orb-3"></div>
      </div>

      <Sidebar 
        context={patientContext} 
        setContext={setPatientContext} 
      />

      <main className="main-content">
        <header style={{ 
          padding: '1.2rem 3rem', 
          borderBottom: '1px solid var(--glass-border)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'rgba(2, 6, 23, 0.2)',
          backdropFilter: 'blur(10px)'
        }}>
          <div>
            <h1 className="gradient-text" style={{ fontSize: '1.4rem' }}>CuraLink AI</h1>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '2px' }}>
              Advanced Medical Reasoning Engine
            </p>
          </div>
          
          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', marginRight: '1rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{user?.name}</span>
            </div>
            <button 
              onClick={handleLogout}
              style={{ 
                background: 'transparent', border: '1px solid var(--glass-border)', 
                borderRadius: '8px', padding: '0.5rem', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}
              title="Logout"
            >
              <LogOut size={16} color="var(--error)" />
            </button>
            <div style={{ width: '1px', height: '24px', background: 'var(--glass-border)' }}></div>
            <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
              <div className="status-dot" style={{ 
                width: 8, height: 8, borderRadius: '50%', background: 'var(--success)',
                boxShadow: '0 0 10px var(--success)'
              }}></div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', fontWeight: 500 }}>System Active</span>
            </div>
            <Activity size={18} color="var(--primary-light)" />
          </div>
        </header>

        <ChatInterface 
          messages={messages} 
          onSendMessage={sendMessage}
          loading={loading}
        />
      </main>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return (saved && saved !== 'undefined') ? JSON.parse(saved) : null;
  });

  return (
    <Router>
      <Routes>
        <Route path="/login" element={
          user ? <Navigate to="/" /> : <Auth type="login" onAuthSuccess={setUser} />
        } />
        <Route path="/register" element={
          user ? <Navigate to="/" /> : <Auth type="register" onAuthSuccess={setUser} />
        } />
        <Route path="/" element={
          user ? <MainApp /> : <Navigate to="/login" />
        } />
      </Routes>
    </Router>
  );
}

export default App;
