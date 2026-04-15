import React, { useState } from 'react';
import { Menu } from 'lucide-react';
import './App.css';
import M3uLoader from './components/M3uLoader';
import Player from './components/Player';
import EpgGrid from './components/EpgGrid';
import MovieCatalog from './components/MovieCatalog';
import HomeDashboard from './components/HomeDashboard';

function App() {
  const [iptvData, setIptvData] = useState({ channels: [], categories: { live: [], movie: [], series: [] }, stats: { live: 0, movie: 0, series: 0 } });
  const [currentChannel, setCurrentChannel] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('live');

  const handleListLoaded = (data) => {
    setIptvData(data);
    // On mobile screens, default sidebar to closed once loaded so user sees player immediately
    if (window.innerWidth <= 768) {
      setSidebarOpen(false);
    }
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="app-container">
      <div className="player-layout">
        <EpgGrid 
          channels={iptvData.channels} 
          categories={iptvData.categories} 
          onSelectChannel={setCurrentChannel} 
          currentChannel={currentChannel}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onLoaded={handleListLoaded}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />
        { (activeTab === 'movie' || activeTab === 'series') && !currentChannel ? (
          <div className="video-container" style={{ width: '100%', height: '100%', position: 'relative' }}>
             <button onClick={toggleSidebar} className="toggle-sidebar-btn" title="Lista de Canales">
               <Menu size={24} />
             </button>
             <MovieCatalog 
               movies={iptvData.channels.filter(ch => ch.type === activeTab)} 
               onPlay={(ch) => {
                 setCurrentChannel(ch);
                 if (window.innerWidth <= 768) setSidebarOpen(false);
               }} 
             />
          </div>
        ) : (
          <Player 
            currentChannel={currentChannel} 
            toggleSidebar={toggleSidebar} 
            stats={iptvData.stats}
            onSelectTab={(tab) => {
              setActiveTab(tab);
              setCurrentChannel(null);
              setSidebarOpen(true);
            }}
          />
        )}
      </div>
    </div>
  );
}

export default App;
