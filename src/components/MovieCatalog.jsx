import React, { useState, useEffect } from 'react';
import { getMoviePoster } from '../utils/tmdb';

const MovieCard = ({ channel, onPlay }) => {
  const [poster, setPoster] = useState(channel.logo || '/pampita-logo.png');

  useEffect(() => {
    // Si ya tiene un logo que parece una URL externa válida (no el logo por defecto), lo usamos.
    if (channel.logo && channel.logo.startsWith('http')) {
      return;
    }

    const fetchPoster = async () => {
      const realPoster = await getMoviePoster(channel.name);
      if (realPoster) {
        setPoster(realPoster);
      }
    };
    fetchPoster();
  }, [channel.name, channel.logo]);

  return (
    <div className="movie-card animate-fade-in" onClick={() => onPlay(channel)}>
      <img src={poster} alt={channel.name} className="movie-poster" loading="lazy" />
      <div className="movie-overlay">
        <div className="movie-title">{channel.name}</div>
        <div className="movie-group">{channel.group}</div>
      </div>
    </div>
  );
};

export default function MovieCatalog({ movies, onPlay }) {
  if (!movies || movies.length === 0) {
    return (
      <div className="catalog-container no-content">
        <p>No se encontraron películas en esta categoría.</p>
      </div>
    );
  }

  return (
    <div className="catalog-container">
      {movies.map((movie, index) => (
        <MovieCard key={movie.uid || index} channel={movie} onPlay={onPlay} />
      ))}
    </div>
  );
}
