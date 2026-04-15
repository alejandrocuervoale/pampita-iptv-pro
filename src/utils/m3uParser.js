export const parseM3u = (content) => {
  return new Promise((resolve, reject) => {
    try {
      const lines = content.split('\n');
      const channels = [];
      const stats = { live: 0, movie: 0, series: 0 };
      const categoriesSet = { live: new Set(['Todos']), movie: new Set(['Todos']), series: new Set(['Todos']) };
      
      let currentChannel = null;

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        
        if (line.startsWith('#EXTINF:')) {
          currentChannel = {
            id: '',
            name: 'Unknown Channel',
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
          if (namePart) {
            currentChannel.name = namePart.trim();
          }

          // --- Heurística de Categorización VOD vs LiveTV ---
          const nameLower = currentChannel.name.toLowerCase();
          const groupLower = currentChannel.group.toLowerCase();
          
          if (groupLower.includes('serie') || groupLower.includes('temporada') || groupLower.includes('capitulo') || nameLower.match(/s\d{1,2}e\d{1,2}/i)) {
            currentChannel.type = 'series';
          } else if (groupLower.includes('pelicula') || groupLower.includes('movie') || groupLower.includes('vod') || groupLower.includes('cine') || groupLower.includes('estreno')) {
            currentChannel.type = 'movie';
          } else {
            currentChannel.type = 'live'; 
          }

        } else if (line !== '' && !line.startsWith('#')) {
          if (currentChannel) {
            currentChannel.url = line;
            
            // Re-evaluar por url si seguia siendo 'live' y tiene extension de archivo comun VOD
            if (currentChannel.type === 'live' && (line.includes('.mp4') || line.includes('.mkv') || line.includes('.avi'))) {
               currentChannel.type = 'movie'; 
            }

            currentChannel.uid = currentChannel.id + currentChannel.name + i;
            
            channels.push(currentChannel);
            stats[currentChannel.type]++;
            categoriesSet[currentChannel.type].add(currentChannel.group);
            
            currentChannel = null;
          }
        }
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
