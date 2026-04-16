import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import ChatInterface from './components/ChatInterface';
import Sidebar from './components/Sidebar';
import { Activity } from 'lucide-react';

const API_BASE = 'http://localhost:5000/api/chat';

function App() {
  const [userId] = useState('user_' + Math.random().toString(36).substr(2, 9));
  const [patientContext, setPatientContext] = useState({
    name: 'John Smith',
    disease: 'Parkinson’s disease',
    location: 'Toronto, Canada',
    additionalQuery: ''
  });
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const initSession = async () => {
      try {
        await axios.post(`${API_BASE}/session`, { userId, patientContext });
      } catch (err) {
        console.error('Session Init Error:', err);
      }
    };
    initSession();
  }, [userId, patientContext]);

  const sendMessage = async (text) => {
    setLoading(true);
    const userMsg = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);

    try {
      const res = await axios.post(`${API_BASE}/message`, { userId, message: text });
      setMessages(res.data.sessionMessages);
    } catch (err) {
      console.error('Chat Error:', err);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'Error communicating with the research engine. Please check if the backend is running at http://localhost:5000.' 
      }]);
    } finally {
      setLoading(false);
    }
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

export default App;
