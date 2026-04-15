export const parseM3u = (content) => {
  return new Promise((resolve, reject) => {
    try {
      if (!content) return reject(new Error('El contenido de la lista está vacío.'));

      // Limpiar BOM (Byte Order Mark) invisible que rompe el inicio del archivo
      const cleanContent = content.replace(/^\uFEFF/, '').trim();

      // Detectar si es HTML (común en errores de proxy)
      if (cleanContent.toLowerCase().startsWith('<doctype') || cleanContent.toLowerCase().startsWith('<html')) {
        return reject(new Error('Error de Servidor: La URL devolvió una página web/error en lugar de una lista. Descarga el archivo M3U y súbelo usando el botón de "Seleccionar archivo".'));
      }

      const lines = cleanContent.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
      const channels = [];
      const stats = { live: 0, movie: 0, series: 0 };
      const categoriesSet = { live: new Set(['Todos']), movie: new Set(['Todos']), series: new Set(['Todos']) };
      
      let currentChannel = null;

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        if (line.startsWith('#EXTINF:')) {
          currentChannel = {
            id: '',
            name: 'Canal sin nombre',
            logo: '',
            group: 'Sin Categoría',
            url: '',
            type: 'live'
          };

          const idMatch = line.match(/tvg-id="([^"]*)"/);
          if (idMatch && idMatch[1]) currentChannel.id = idMatch[1];
          
          const logoMatch = line.match(/tvg-logo="([^"]*)"/);
          if (logoMatch && logoMatch[1]) currentChannel.logo = logoMatch[1];

          const groupMatch = line.match(/group-title="([^"]*)"/);
          if (groupMatch && groupMatch[1]) {
            currentChannel.group = groupMatch[1];
          }

          const namePart = line.split(',').pop();
          if (namePart) currentChannel.name = namePart.trim();

          // Heurística de Categorización
          const nl = currentChannel.name.toLowerCase();
          const gl = currentChannel.group.toLowerCase();
          if (gl.includes('serie') || gl.includes('temporada') || nl.match(/s\d{1,2}e\d{1,2}/i)) {
            currentChannel.type = 'series';
          } else if (gl.includes('pelicula') || gl.includes('movie') || gl.includes('vod') || gl.includes('cine')) {
            currentChannel.type = 'movie';
          }

        } else if (!line.startsWith('#') && (line.includes('://') || line.length > 5)) {
          // Si no es un comentario y parece un enlace o ruta
          if (!currentChannel) {
            currentChannel = {
              id: '',
              name: `Canal ${channels.length + 1}`,
              logo: '',
              group: 'General',
              url: line,
              type: 'live'
            };
          } else {
            currentChannel.url = line;
          }

          // Ajuste de tipo por extensión
          const lowLine = line.toLowerCase();
          if (currentChannel.type === 'live' && (lowLine.includes('.mp4') || lowLine.includes('.mkv') || lowLine.includes('.avi'))) {
            currentChannel.type = 'movie'; 
          }

          currentChannel.uid = `uid-${i}-${channels.length}`;
          channels.push(currentChannel);
          
          stats[currentChannel.type]++;
          categoriesSet[currentChannel.type].add(currentChannel.group);
          currentChannel = null;
        }
      }

      if (channels.length === 0) {
        return reject(new Error('No se encontraron canales. El archivo no parece tener un formato M3U válido o los enlaces están mal formados.'));
      }

      resolve({
        channels,
        categories: {
          live: Array.from(categoriesSet.live).sort(),
          movie: Array.from(categoriesSet.movie).sort(),
          series: Array.from(categoriesSet.series).sort()
        },
        stats
      });
      
    } catch (e) {
      reject(e);
    }
  });
};
