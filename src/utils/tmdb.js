const TMDB_API_KEY = '5cc7773f3c4c9d9681323b692634e9e0'; // Key pública común de ejemplo para propósitos educativos/testing
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

export const getMoviePoster = async (title) => {
  if (!title) return null;
  
  try {
    // Intentar buscar por título
    const response = await fetch(`${BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(title)}&language=es-ES`);
    const data = await response.json();
    
    if (data.results && data.results.length > 0) {
      const posterPath = data.results[0].poster_path;
      if (posterPath) {
        return `${IMAGE_BASE_URL}${posterPath}`;
      }
    }
    
    // Si no es película, intentar buscar como serie
    const tvResponse = await fetch(`${BASE_URL}/search/tv?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(title)}&language=es-ES`);
    const tvData = await tvResponse.json();
    
    if (tvData.results && tvData.results.length > 0) {
      const posterPath = tvData.results[0].poster_path;
      if (posterPath) {
        return `${IMAGE_BASE_URL}${posterPath}`;
      }
    }
    
    return null;
  } catch (error) {
    console.warn('Error fetching TMDB poster:', error);
    return null;
  }
};
