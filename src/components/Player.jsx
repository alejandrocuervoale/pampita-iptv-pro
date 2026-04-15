import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import { Menu } from 'lucide-react';
import HomeDashboard from './HomeDashboard';

export default function Player({ currentChannel, toggleSidebar, stats, onSelectTab }) {
  const videoRef = useRef(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let hls = null;
    const video = videoRef.current;

    if (!currentChannel || !currentChannel.url) {
      if (video) {
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
      return;
    }

    setError(null);
    const streamUrl = currentChannel.url;

    if (Hls.isSupported()) {
      hls = new Hls({
        maxMaxBufferLength: 60,
        enableWorker: true,
        xhrSetup: function(xhr, url) {
          xhr.withCredentials = false; // Ayuda con servidores que no aceptan credenciales
        }
      });
      hls.loadSource(streamUrl);
      hls.attachMedia(video);
      
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(e => console.log('Autoplay prevented:', e));
      });

      let netErrors = 0;
      hls.on(Hls.Events.ERROR, (event, data) => {
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              netErrors++;
              if (netErrors <= 1) {
                console.log("Network error, retrying once...");
                hls.startLoad();
              } else {
                hls.destroy();
                // Último intento nativo.
                video.src = streamUrl;
                video.play().catch(e => {
                  setError("Error CORS/Red: El servidor IPTV bloquea navegadores web. Formato nativo tampoco soportado.");
                });
              }
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              hls.recoverMediaError();
              break;
            default:
              hls.destroy();
              setError("No se puede reproducir: Error de Formato o Bloqueo de Red. Si usas Chrome, prueba la extensión 'Allow CORS' durante el desarrollo web.");
              break;
          }
        }
      });
    } else {
      // Si no hay soporte HLS.js (ej. Safari)
      video.src = streamUrl;
      video.addEventListener('loadedmetadata', () => {
        video.play().catch(e => console.log('Autoplay prevented:', e));
      });
      video.addEventListener('error', () => {
         setError("Formato multimedia no admitido o bloqueado por el servidor IPTV en la web.");
      });
    }

    return () => {
      if (hls) {
        hls.destroy();
      }
    };
  }, [currentChannel]);

  if (!currentChannel) {
    return (
      <div className="video-container">
        <button onClick={toggleSidebar} className="toggle-sidebar-btn" title="Lista de Canales">
          <Menu size={24} />
        </button>
        {stats && stats.live + stats.movie + stats.series > 0 ? (
          <HomeDashboard stats={stats} onSelectTab={onSelectTab} />
        ) : (
          <div className="no-channel-selected">
            <img src="/pampita-logo.png" alt="Logo" style={{ width: 100, height: 100, opacity: 0.5, borderRadius: '50%' }} />
            <h2>Pampita IPTV Pro</h2>
            <p>Sube tu lista en la guía lateral para comenzar</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="video-container">
      <button onClick={toggleSidebar} className="toggle-sidebar-btn" title="Lista de Canales">
        <Menu size={24} />
      </button>

      <video 
        ref={videoRef} 
        className="video-element" 
        controls 
        autoPlay 
        playsInline
      />
      
      {error && (
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', background: 'rgba(200,0,0,0.8)', color: 'white', padding: '20px', borderRadius: '10px', textAlign: 'center' }}>
          {error}
        </div>
      )}

      {/* Modern Overlay for TV / Android */}
      <div className="controls-overlay">
        <div className="player-header">
           <div className="current-channel-badge" style={{ marginLeft: '70px' }}>
              {currentChannel.logo ? (
                <img src={currentChannel.logo} alt={currentChannel.name} onError={(e) => { e.target.style.display = 'none'; }} />
              ) : null}
              <div>
                <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#fff' }}>{currentChannel.name}</h3>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--accent)' }}>{currentChannel.group}</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
