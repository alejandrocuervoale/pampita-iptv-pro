import React, { useState, useMemo } from 'react';
import { Search, X, Tv, Film, PlaySquare } from 'lucide-react';
import M3uLoader from './M3uLoader'; 

export default function EpgGrid({ channels, categories, onSelectChannel, currentChannel, isOpen, onClose, onLoaded, activeTab, setActiveTab }) {
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [searchQuery, setSearchQuery] = useState('');

  // Cambiar pestaña limpia filtros
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSelectedCategory('Todos');
    setSearchQuery('');
  };

  const filteredChannels = useMemo(() => {
    return channels.filter(c => {
      if (c.type !== activeTab) return false;
      const matchCat = selectedCategory === 'Todos' || c.group === selectedCategory;
      const matchSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [channels, activeTab, selectedCategory, searchQuery]);

  const activeCategories = (categories && categories[activeTab]) || ['Todos'];

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`} style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="sidebar-header">
        <img src="/pampita-logo.png" alt="Logo" className="sidebar-logo" />
        <span className="sidebar-title">Canales IPTV</span>
        <button className="btn-secondary" onClick={onClose} style={{ marginLeft: 'auto', padding: '8px', border: 'none', background: 'transparent' }}>
            <X size={20} color="#fff" />
        </button>
      </div>

      {channels.length === 0 ? (
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
            <M3uLoader onLoaded={onLoaded} />
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', borderBottom: '1px solid var(--panel-border)' }}>
            <button 
              onClick={() => handleTabChange('live')}
              style={{ flex: 1, padding: '12px 0', border: 'none', background: activeTab === 'live' ? 'rgba(242, 19, 109, 0.15)' : 'transparent', color: activeTab === 'live' ? 'var(--primary)' : '#fff', fontWeight: 'bold', borderBottom: activeTab === 'live' ? '2px solid var(--primary)' : '2px solid transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
              <Tv size={16}/> TV
            </button>
            <button 
              onClick={() => handleTabChange('movie')}
              style={{ flex: 1, padding: '12px 0', border: 'none', background: activeTab === 'movie' ? 'rgba(242, 19, 109, 0.15)' : 'transparent', color: activeTab === 'movie' ? 'var(--primary)' : '#fff', fontWeight: 'bold', borderBottom: activeTab === 'movie' ? '2px solid var(--primary)' : '2px solid transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
              <Film size={16}/> Cine
            </button>
            <button 
              onClick={() => handleTabChange('series')}
              style={{ flex: 1, padding: '12px 0', border: 'none', background: activeTab === 'series' ? 'rgba(242, 19, 109, 0.15)' : 'transparent', color: activeTab === 'series' ? 'var(--primary)' : '#fff', fontWeight: 'bold', borderBottom: activeTab === 'series' ? '2px solid var(--primary)' : '2px solid transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
              <PlaySquare size={16}/> Series
            </button>
          </div>

          <div className="category-filter" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <select 
              className="category-select" 
              value={selectedCategory} 
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {activeCategories.map((cat, idx) => (
                <option key={idx} value={cat}>{cat}</option>
              ))}
            </select>

            <div style={{ position: 'relative' }}>
              <Search size={18} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                placeholder={`Buscar en ${activeTab === 'live' ? 'TV' : activeTab === 'movie' ? 'Cine' : 'Series'}...`}
                className="input-premium" 
                style={{ paddingLeft: '36px', height: '40px' }}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="channel-list" style={{ flex: 1, overflowY: 'auto' }}>
            {filteredChannels.length === 0 && (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '20px' }}>
                No se encontraron {activeTab === 'movie' ? 'películas' : activeTab === 'series' ? 'series' : 'canales'} <br/>en esta categoría.
              </div>
            )}
            {filteredChannels.map(channel => (
              <div 
                key={channel.uid} 
                className={`channel-item ${currentChannel?.uid === channel.uid ? 'active' : ''}`}
                onClick={() => {
                  onSelectChannel(channel);
                  if (window.innerWidth <= 768) onClose(); 
                }}
              >
                {channel.logo ? (
                  <img src={channel.logo} alt="" className="channel-logo" loading="lazy" onError={(e) => { e.target.src = '/pampita-logo.png'; }} />
                ) : (
                  <div className="channel-logo" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {activeTab === 'movie' ? <Film size={16} color="#fff" /> : activeTab === 'series' ? <PlaySquare size={16} color="#fff" /> : <Tv size={16} color="#fff" />}
                  </div>
                )}
                <div className="channel-info">
                  <div className="channel-name">{channel.name}</div>
                  <div className="channel-category">{channel.group}</div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </aside>
  );
}
