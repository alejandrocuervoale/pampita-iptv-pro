import React from 'react';
import { Tv, Film, PlaySquare } from 'lucide-react';

export default function HomeDashboard({ stats, onSelectTab }) {
  return (
    <div className="dashboard-container animate-fade-in" style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '40px',
      padding: '40px',
      height: '100%',
      width: '100%',
      textAlign: 'center'
    }}>
      <div style={{ marginBottom: '20px' }}>
        <img src="/pampita-logo.png" alt="Logo" style={{ width: '120px', height: '120px', borderRadius: '50%', marginBottom: '20px', border: '4px solid var(--primary)', boxShadow: '0 0 40px var(--primary-glow)' }} />
        <h1 style={{ fontSize: '3.5rem', fontWeight: '800', background: 'linear-gradient(to right, #fff, var(--primary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', textTransform: 'uppercase' }}>Pampita IPTV Pro</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }}>Selecciona una categoría para explorar el contenido</p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '24px',
        width: '100%',
        maxWidth: '1000px'
      }}>
        {/* Card TV */}
        <div onClick={() => onSelectTab('live')} className="glass-panel dashboard-card">
          <Tv size={48} color="var(--primary)" />
          <h2>TV EN VIVO</h2>
          <span className="count-badge">{stats.live || 0} Canales</span>
          <p>Señales de televisión en tiempo real por protocolo HLS.</p>
        </div>

        {/* Card Cine */}
        <div onClick={() => onSelectTab('movie')} className="glass-panel dashboard-card">
          <Film size={48} color="var(--primary)" />
          <h2>PELÍCULAS</h2>
          <span className="count-badge">{stats.movie || 0} Títulos</span>
          <p>VOD: Catálogo de cine y contenido bajo demanda.</p>
        </div>

        {/* Card Series */}
        <div onClick={() => onSelectTab('series')} className="glass-panel dashboard-card">
          <PlaySquare size={48} color="var(--primary)" />
          <h2>SERIES</h2>
          <span className="count-badge">{stats.series || 0} Temporadas</span>
          <p>Episodios y shows organizados cronológicamente.</p>
        </div>
      </div>

      <style>{`
        .dashboard-card {
          padding: 40px 24px;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          border: 1px solid var(--panel-border);
        }
        .dashboard-card:hover {
          transform: translateY(-10px) scale(1.02);
          background: rgba(242, 19, 109, 0.08);
          border-color: var(--primary);
          box-shadow: 0 20px 40px rgba(0,0,0,0.4);
        }
        .dashboard-card h2 {
          font-family: var(--font-heading);
          font-weight: 800;
          letter-spacing: 1px;
        }
        .dashboard-card p {
          font-size: 0.9rem;
          color: var(--text-muted);
        }
        .count-badge {
          background: var(--primary);
          color: white;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: bold;
        }
      `}</style>
    </div>
  );
}
