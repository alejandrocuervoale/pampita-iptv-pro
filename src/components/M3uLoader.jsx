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
      // Sistema Super Proxy Triple Vía
      const proxies = [
        { name: 'AllOrigins', url: `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}` },
        { name: 'CorsProxy', url: `https://corsproxy.io/?${encodeURIComponent(url)}` },
        { name: 'Directo', url: url }
      ];
      
      let text = null;
      let successProxy = '';

      for (let proxy of proxies) {
        try {
          console.log(`Intentando cargar con ${proxy.name}...`);
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 8000); // 8s timeout
          
          const response = await fetch(proxy.url, { signal: controller.signal });
          clearTimeout(timeoutId);
          
          if (response.ok) {
            text = await response.text();
            if (text && text.trim().startsWith('#EXT')) {
              successProxy = proxy.name;
              break; 
            }
          }
        } catch (err) {
          console.warn(`${proxy.name} falló:`, err);
        }
      }
      
      if (!text || !text.includes('#EXT')) {
        throw new Error('No se pudo establecer una conexión estable con la lista. El servidor IPTV está bloqueando el acceso desde navegadores. Intenta descargar el archivo y subirlo localmente.');
      }
      
      const iptvData = await parseM3u(text);
      onLoaded(iptvData);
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
