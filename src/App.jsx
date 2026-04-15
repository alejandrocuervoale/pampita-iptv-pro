import React, { useState } from 'react';
import './App.css';
import M3uLoader from './components/M3uLoader';
import Player from './components/Player';
import EpgGrid from './components/EpgGrid';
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
        <Player 
          currentChannel={currentChannel} 
          toggleSidebar={toggleSidebar} 
          stats={iptvData.stats}
          onSelectTab={(tab) => {
            setActiveTab(tab);
            setSidebarOpen(true);
          }}
        />
      </div>
    </div>
  );
}

export default App;
