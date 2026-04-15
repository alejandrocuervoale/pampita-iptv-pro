import React, { useState } from 'react';
import { UploadCloud, Link as LinkIcon, Play } from 'lucide-react';
import { parseM3u } from '../utils/m3uParser';

export default function M3uLoader({ onLoaded }) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleUrlSubmit = async (e) => {
    e.preventDefault();
    if (!url) return;
    setLoading(true);
    setError(null);
    try {
      // Intentar múltiples CORS proxies y luego un fetch directo
      const corsProxies = [
        'https://api.allorigins.win/raw?url=',
        'https://corsproxy.io/?'
      ];
      
      let text = null;
      let lastError = null;

      for (let proxy of corsProxies) {
        try {
          const response = await fetch(`${proxy}${encodeURIComponent(url)}`);
          if (response.ok) {
            text = await response.text();
            if (text && text.length > 50) break; // Asumir que obtuvo un m3u y no una pagina de error
          }
        } catch (err) {
          lastError = err;
        }
      }
      
      if (!text) {
        // Como último intento, tratar de alcanzarla saltando proxies (si el servidor lo permite nativamente)
        try {
          const directResponse = await fetch(url);
          if (directResponse.ok) {
            text = await directResponse.text();
          } else {
             throw new Error('Direct fetch HTTP status no ok');
          }
        } catch (err) {
          throw new Error('No se pudo cargar la lista M3U. El proxy bloqueó o la URL no responde. Intenta descargar el archivo a tu computadora/móvil y cárgalo con la opción de "Seleccionar archivo" abajo.');
        }
      }
      
      const { channels, categories } = await parseM3u(text);
      if (channels.length === 0) throw new Error('No se encontraron canales válidos bajo esta URL.');
      
      onLoaded({ channels, categories, url });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    setError(null);

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target.result;
        const { channels, categories } = await parseM3u(text);
        if (channels.length === 0) throw new Error('El archivo no contiene canales válidos.');
        onLoaded({ channels, categories, url: 'file' });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="loader-view animate-fade-in">
      <img src="/pampita-logo.png" alt="Pampita IPTV Pro" className="logo-main" />
      <h1 className="title-main">Pampita IPTV</h1>
      <p className="subtitle">Premium Streaming Experience</p>

      <div className="upload-card glass-panel">
        <form onSubmit={handleUrlSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', fontWeight: '500' }}>
              <LinkIcon size={18} /> URL de lista M3U
            </label>
            <input 
              type="text" 
              className="input-premium" 
              placeholder="http://miservidor.com/lista.m3u8"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>
          <button type="submit" className="btn-primary" disabled={loading} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
            {loading ? 'Cargando...' : <><Play size={18}/> Conectar Lista</>}
          </button>
        </form>

        <div className="divider">O cargar desde archivo</div>

        <div>
          <label htmlFor="file-upload" className="btn-secondary" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', width: '100%', textAlign: 'center' }}>
            <UploadCloud size={18}/> Seleccionar archivo .m3u
          </label>
          <input 
            id="file-upload" 
            type="file" 
            accept=".m3u,.m3u8" 
            style={{ display: 'none' }} 
            onChange={handleFileUpload}
            disabled={loading}
          />
        </div>

        {error && <div style={{ color: '#ff4444', background: 'rgba(255,0,0,0.1)', padding: '12px', borderRadius: '8px', marginTop: '10px', textAlign: 'center' }}>{error}</div>}
      </div>
    </div>
  );
}
