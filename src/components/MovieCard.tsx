import React from 'react';
import { Bookmark, Check, Heart, Star } from 'lucide-react';
import type { Movie } from '../types/movie';
import { MoviePoster } from './MoviePoster';

interface MovieCardProps {
  movie: Movie;
  isInWatchlist: boolean;
  isFavorite: boolean;
  isWatched: boolean;
  onSelect: (movie: Movie) => void;
  onToggleWatchlist: (movieId: string) => void;
  onToggleFavorite: (movieId: string) => void;
}

export const MovieCard: React.FC<MovieCardProps> = ({
  movie,
  isInWatchlist,
  isFavorite,
  isWatched,
  onSelect,
  onToggleWatchlist,
  onToggleFavorite,
}) => {
  return (
    <article
      onClick={() => onSelect(movie)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(movie);
        }
      }}
      className="group relative flex flex-col rounded-xl bg-[#0D0D10] border border-white/10 hover:border-[#F5C518]/60 overflow-hidden cursor-pointer transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C518]"
    >
      {/* Poster Container */}
      <div className="relative aspect-[2/3] w-full overflow-hidden">
        <MoviePoster
          movie={movie}
          className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
        />

        {/* Subtle top gradient for action controls */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/75 via-black/30 to-transparent pointer-events-none"
        />

        {/* Quick action controls */}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 z-10">
          <button
            type="button"
            aria-label={isFavorite ? `Remove ${movie.title} from favourites` : `Add ${movie.title} to favourites`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(movie.id);
            }}
            className={`w-9 h-9 rounded-lg flex items-center justify-center backdrop-blur-md transition-colors duration-150 ${
              isFavorite
                ? 'bg-[#F5C518] text-black'
                : 'bg-black/65 text-zinc-200 hover:bg-black/90 hover:text-[#FFD84D] border border-white/15'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-black' : ''}`} />
          </button>

          <button
            type="button"
            aria-label={isInWatchlist ? `Remove ${movie.title} from watchlist` : `Save ${movie.title} to watchlist`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleWatchlist(movie.id);
            }}
            className={`w-9 h-9 rounded-lg flex items-center justify-center backdrop-blur-md transition-colors duration-150 ${
              isInWatchlist
                ? 'bg-[#F5C518] text-black'
                : 'bg-black/65 text-zinc-200 hover:bg-black/90 hover:text-[#FFD84D] border border-white/15'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isInWatchlist ? 'fill-black' : ''}`} />
          </button>
        </div>

        {/* Watched subtle indicator */}
        {isWatched && (
          <div className="absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-black/80 border border-[#F5C518]/40 text-[11px] font-medium text-[#FFD84D]">
            <Check className="w-3 h-3" />
            <span>Watched</span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-col flex-1 p-4 gap-2">
        {/* Clean unboxed metadata with typographic separators */}
        <div className="flex items-center justify-between gap-2 text-xs text-zinc-400">
          <span className="truncate">{movie.primaryGenre}</span>
          <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#FFD84D] shrink-0">
            <Star className="w-3.5 h-3.5 fill-[#F5C518] text-[#F5C518]" />
            {movie.rating.toFixed(1)}
          </span>
        </div>

        <h3 className="font-display text-base font-semibold text-white group-hover:text-[#FFD84D] transition-colors duration-150 line-clamp-1">
          {movie.title}
        </h3>

        <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
          {movie.description}
        </p>

        <div className="mt-auto pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-zinc-400 font-mono tabular-nums">
          <span>{movie.year}</span>
          <span>
            {Math.floor(movie.durationMinutes / 60)}h {movie.durationMinutes % 60}m
          </span>
        </div>
      </div>
    </article>
  );
};
