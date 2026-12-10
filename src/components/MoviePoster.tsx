import React, { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import type { Movie } from '../types/movie';

interface MoviePosterProps {
  movie: Movie;
  className?: string;
  showTextOverlay?: boolean;
}

export const MoviePoster: React.FC<MoviePosterProps> = ({
  movie,
  className = '',
  showTextOverlay = true,
}) => {
  const archiveFallbackUrl = movie.archiveId
    ? `https://archive.org/services/img/${encodeURIComponent(movie.archiveId)}`
    : undefined;

  const [activeSrc, setActiveSrc] = useState<string | undefined>(
    movie.posterUrl || archiveFallbackUrl
  );
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [bgPrimary, bgSecondary, accent] = movie.palette;

  useEffect(() => {
    setActiveSrc(movie.posterUrl || archiveFallbackUrl);
    setImgLoaded(false);
    setImgFailed(false);
  }, [movie.id, movie.posterUrl, archiveFallbackUrl]);

  const handleImageError = () => {
    if (archiveFallbackUrl && activeSrc !== archiveFallbackUrl) {
      setImgLoaded(false);
      setActiveSrc(archiveFallbackUrl);
      return;
    }
    setImgFailed(true);
  };

  const hasRemotePoster = Boolean(activeSrc) && !imgFailed;

  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      style={{
        background: `radial-gradient(circle at 50% 24%, ${bgSecondary} 0%, ${bgPrimary} 58%, #070709 100%)`,
      }}
    >
      {/* Subtle architectural film frame & atmospheric light */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-45 pointer-events-none"
        style={{
          background: `radial-gradient(circle at 50% 18%, ${accent}33 0%, transparent 58%)`,
        }}
      />

      {/* Fallback theatrical composition (only visible while image loads or if image unavailable) */}
      <div
        className={`absolute inset-0 flex flex-col justify-between p-4 sm:p-5 border border-white/10 transition-opacity duration-300 ${
          imgLoaded && hasRemotePoster ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="flex items-center justify-between text-[10px] tracking-[0.2em] uppercase text-zinc-300/80 font-medium">
          <span className="truncate max-w-[70%]">{movie.country.split('/')[0].trim()}</span>
          <span className="font-mono tabular-nums text-[#FFD84D]">{movie.year}</span>
        </div>

        <div className="flex flex-col items-center justify-center my-auto py-3">
          <div className="relative flex items-center justify-center w-14 h-14 mb-4">
            <div
              className="absolute inset-0 rounded-full blur-md opacity-60"
              style={{ backgroundColor: accent }}
            />
            <div className="relative w-12 h-12 rounded-full border border-[#F5C518]/40 bg-black/35 flex items-center justify-center">
              <Star className="w-5 h-5 text-[#FFD84D] fill-[#F5C518]/80" />
            </div>
          </div>

          {showTextOverlay && (
            <div className="text-center px-1">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#F5C518]/90 mb-1.5 font-medium">
                {movie.primaryGenre}
              </p>
              <h4 className="font-display text-lg sm:text-xl font-semibold text-white leading-tight tracking-tight text-balance drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
                {movie.title}
              </h4>
            </div>
          )}
        </div>

        <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-zinc-400">
          <span className="truncate pr-2">Dir. {movie.director}</span>
          <span className="font-mono tabular-nums shrink-0">{movie.ageRating}</span>
        </div>
      </div>

      {/* Real official movie poster front cover */}
      {hasRemotePoster && (
        <img
          src={activeSrc}
          alt={`${movie.title} (${movie.year}) movie poster`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onLoad={() => setImgLoaded(true)}
          onError={handleImageError}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
            imgLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
};
