import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Terminal, BookOpen, ExternalLink, BrainCircuit, FlaskConical, Pill, Stethoscope, FileSearch, HeartPulse, ShieldCheck } from 'lucide-react';

const SUGGESTIONS = [
  { icon: FlaskConical, label: 'Latest Research', query: 'What are the latest research breakthroughs and treatments for my condition?' },
  { icon: Pill, label: 'Treatment Options', query: 'What are the current treatment options and medications available?' },
  { icon: Stethoscope, label: 'Clinical Trials', query: 'Are there any active clinical trials I can participate in near my location?' },
  { icon: FileSearch, label: 'Side Effects', query: 'What are the common side effects of current treatments and how to manage them?' },
  { icon: HeartPulse, label: 'Lifestyle Tips', query: 'What lifestyle changes and daily routines can help manage my condition better?' },
  { icon: ShieldCheck, label: 'Prevention', query: 'What preventive measures and early detection methods are recommended?' },
];

const ChatInterface = ({ messages, onSendMessage, loading }) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() && !loading) {
      onSendMessage(input);
      setInput('');
    }
  };

  const handleSuggestionClick = (query) => {
    if (!loading) {
      onSendMessage(query);
    }
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: 'calc(100vh - 80px)' }}>
      <div style={{ flex: 1, overflowY: 'auto', padding: '2rem 3rem' }}>
        {messages.length === 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            style={{ 
              height: '100%', display: 'flex', flexDirection: 'column', 
              alignItems: 'center', justifyContent: 'center'
            }}
          >
            <BrainCircuit size={56} color="var(--primary-light)" style={{ marginBottom: '1.5rem', opacity: 0.7 }} />
            <h2 style={{ marginBottom: '0.5rem', fontWeight: 600, fontSize: '1.5rem' }}>How can I help you today?</h2>
            <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem', marginBottom: '2.5rem' }}>
              Select a topic below or type your own medical research query
            </p>
            
            <div style={{ 
              display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', 
              gap: '1rem', maxWidth: '720px', width: '100%' 
            }}>
              {SUGGESTIONS.map((s, i) => {
                const Icon = s.icon;
                return (
                  <motion.button
                    key={i}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * i, duration: 0.3 }}
                    onClick={() => handleSuggestionClick(s.query)}
                    style={{
                      background: 'var(--bg-card)',
                      border: '1px solid var(--glass-border)',
                      borderRadius: '16px',
                      padding: '1.2rem 1rem',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-start',
                      gap: '0.6rem',
                      transition: 'all 0.25s ease',
                      textAlign: 'left',
                      color: 'var(--text-main)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = 'var(--primary)';
                      e.currentTarget.style.boxShadow = '0 8px 25px -8px rgba(99, 102, 241, 0.3)';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'var(--glass-border)';
                      e.currentTarget.style.boxShadow = 'none';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    <Icon size={20} color="var(--primary-light)" />
                    <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{s.label}</span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)', lineHeight: '1.4' }}>{s.query.substring(0, 60)}...</span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <AnimatePresence>
            {messages.map((msg, idx) => (
              <motion.div 
                key={idx} 
                initial={{ opacity: 0, scale: 0.98, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                style={{ 
                  maxWidth: msg.role === 'user' ? '70%' : '90%',
                  alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                }}
              >
                <div style={{ 
                  padding: '1rem 1.25rem',
                  borderRadius: msg.role === 'user' ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
                  background: msg.role === 'user' 
                    ? 'linear-gradient(135deg, var(--primary), var(--secondary))' 
                    : 'var(--bg-card)',
                  border: msg.role === 'user' ? 'none' : '1px solid var(--glass-border)',
                  color: 'white',
                  lineHeight: '1.6',
                  fontSize: '0.95rem',
                  boxShadow: msg.role === 'user' ? '0 8px 30px -10px rgba(99, 102, 241, 0.4)' : 'none'
                }}>
                  <div style={{ whiteSpace: 'pre-wrap' }}>
                    {msg.content}
                  </div>
                  
                  {msg.sources && msg.sources.length > 0 && (
                    <div style={{ marginTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.8rem' }}>
                        <BookOpen size={14} color="var(--accent)" />
                        <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.05rem', textTransform: 'uppercase' }}>
                          Evidence based sources ({msg.sources.length})
                        </span>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.8rem' }}>
                        {msg.sources.map((src, sIdx) => (
                          <a 
                            key={sIdx} 
                            href={src.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            style={{ 
                              textDecoration: 'none', color: 'inherit', display: 'block',
                              padding: '0.8rem', borderRadius: '12px', background: 'rgba(255,255,255,0.03)',
                              border: '1px solid var(--glass-border)', transition: 'all 0.2s ease'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.3)'}
                            onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--glass-border)'}
                          >
                            <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '0.3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginRight: '0.5rem' }}>{src.title}</span>
                              <ExternalLink size={12} style={{ flexShrink: 0, opacity: 0.5 }} />
                            </div>
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-dim)' }}>
                              {src.platform} <span style={{ opacity: 0.3 }}>•</span> {src.year}
                            </div>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {loading && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{ alignSelf: 'flex-start', display: 'flex', gap: '0.8rem', alignItems: 'center', padding: '1rem', color: 'var(--text-dim)' }}
            >
              <div style={{ display: 'flex', gap: '4px' }}>
                <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1 }} style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--primary-light)' }} />
                <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--primary-light)' }} />
                <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--primary-light)' }} />
              </div>
              <span style={{ fontSize: '0.8rem', fontStyle: 'italic' }}>Reasoning through clinical data...</span>
            </motion.div>
          )}
        </div>
        <div ref={messagesEndRef} />
      </div>

      <div style={{ padding: '1.5rem 3rem 2.5rem', background: 'linear-gradient(to top, var(--bg-dark), transparent)' }}>
        <form onSubmit={handleSubmit} style={{ position: 'relative', maxWidth: '1000px', margin: '0 auto' }}>
          <input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Search medical literature or ask for reasoning..."
            className="form-input"
            style={{ 
              width: '100%', padding: '1.1rem 5rem 1.1rem 1.5rem', 
              fontSize: '1rem', background: 'rgba(15, 23, 42, 0.8)',
              borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)'
            }}
          />
          <button 
            type="submit" 
            disabled={loading || !input.trim()}
            style={{ 
              position: 'absolute', right: '0.6rem', top: '0.5rem', 
              padding: '0.7rem', borderRadius: '12px', border: 'none',
              background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
              color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 15px -5px rgba(99, 102, 241, 0.5)',
              transition: 'transform 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            {loading ? <Terminal size={18} className="pulse" /> : <Send size={18} />}
          </button>
        </form>
        <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '1rem', maxWidth: '600px', margin: '1rem auto 0' }}>
          Disclaimer: Curalink provide scientific literature summaries and reasoning based on available research. 
          It does not provide medical advice. Consult with a qualified healthcare provider.
        </p>
      </div>
    </div>
  );
};

export default ChatInterface;
