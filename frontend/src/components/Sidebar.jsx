import React from 'react';
import { User, MapPin, Search, Activity, Heart } from 'lucide-react';

const Sidebar = ({ context, setContext }) => {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setContext(prev => ({ ...prev, [name]: value }));
  };

  return (
    <aside className="sidebar-container">
      <div style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '2.5rem' }}>
          <div style={{ 
            width: 40, height: 40, borderRadius: '12px', 
            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 8px 16px -4px rgba(99, 102, 241, 0.5)'
          }}>
            <Heart color="white" size={22} />
          </div>
          <span style={{ fontWeight: 700, fontSize: '1.2rem', color: 'var(--text-main)' }}>Research Lab</span>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '0.9rem', color: 'var(--text-main)', marginBottom: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <User size={16} color="var(--primary-light)" /> Patient Profile
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-dim)', fontWeight: 600, marginBottom: '0.5rem', letterSpacing: '0.02em' }}>FULL NAME</label>
              <input 
                name="name" 
                className="form-input"
                value={context.name} 
                onChange={handleChange} 
                placeholder="Patient Name"
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-dim)', fontWeight: 600, marginBottom: '0.5rem', letterSpacing: '0.02em' }}>DISEASE/CONDITION</label>
              <div style={{ position: 'relative' }}>
                <input 
                  name="disease" 
                  className="form-input"
                  style={{ paddingLeft: '2.5rem' }}
                  value={context.disease} 
                  onChange={handleChange} 
                  placeholder="e.g. Parkinson's"
                />
                <Search size={14} color="var(--text-muted)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-dim)', fontWeight: 600, marginBottom: '0.5rem', letterSpacing: '0.02em' }}>LOCATION</label>
              <div style={{ position: 'relative' }}>
                <input 
                  name="location" 
                  className="form-input"
                  style={{ paddingLeft: '2.5rem' }}
                  value={context.location} 
                  onChange={handleChange} 
                  placeholder="City, Country"
                />
                <MapPin size={14} color="var(--text-muted)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
              </div>
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.2rem', border: '1px solid rgba(34, 211, 238, 0.2)', background: 'rgba(34, 211, 238, 0.03)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.8rem' }}>
            <Activity size={16} color="var(--accent)" />
            <h4 style={{ fontSize: '0.85rem', color: 'var(--accent)', fontWeight: 600 }}>Active Optimization</h4>
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', lineHeight: '1.6' }}>
            Research parameters are currently tuned for <strong style={{ color: 'var(--text-main)' }}>{context.disease}</strong> protocols in <strong style={{ color: 'var(--text-main)' }}>{context.location}</strong>.
          </p>
        </div>
      </div>

      <div style={{ marginTop: 'auto', padding: '2rem', borderTop: '1px solid var(--glass-border)', textAlign: 'center' }}>
        <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
          Aggregating data from OpenAlex, PubMed, and clinical registries.
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;
