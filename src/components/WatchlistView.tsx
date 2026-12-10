import React, { useMemo, useState } from 'react';
import { Bookmark, Check, Compass, Heart, Star } from 'lucide-react';
import type { DramaGenre, Movie, NavTab, WatchedEntry } from '../types/movie';
import { MovieCard } from './MovieCard';

interface WatchlistViewProps {
  movies: Movie[];
  watchlistIds: string[];
  favoriteIds: string[];
  watchedEntries: WatchedEntry[];
  onSelectMovie: (movie: Movie) => void;
  onToggleWatchlist: (movieId: string) => void;
  onToggleFavorite: (movieId: string) => void;
  onToggleWatched: (movieId: string) => void;
  onRateWatched: (movieId: string, rating: number) => void;
  onNavigate: (tab: NavTab) => void;
}

type WatchlistSubTab = 'watchlist' | 'favorites' | 'watched';

export const WatchlistView: React.FC<WatchlistViewProps> = ({
  movies,
  watchlistIds,
  favoriteIds,
  watchedEntries,
  onSelectMovie,
  onToggleWatchlist,
  onToggleFavorite,
  onToggleWatched,
  onRateWatched,
  onNavigate,
}) => {
  const [subTab, setSubTab] = useState<WatchlistSubTab>('watchlist');

  const watchedIds = useMemo(() => watchedEntries.map((w) => w.movieId), [watchedEntries]);

  const watchlistMovies = useMemo(
    () => movies.filter((m) => watchlistIds.includes(m.id)),
    [movies, watchlistIds]
  );

  const favoriteMovies = useMemo(
    () => movies.filter((m) => favoriteIds.includes(m.id)),
    [movies, favoriteIds]
  );

  const watchedMovies = useMemo(
    () => movies.filter((m) => watchedIds.includes(m.id)),
    [movies, watchedIds]
  );

  // Compute similar movies from saved watchlist + favorites + watched
  const similarMovies = useMemo(() => {
    const savedIds = new Set([...watchlistIds, ...favoriteIds, ...watchedIds]);
    const sourceMovies = movies.filter((m) => savedIds.has(m.id));
    if (sourceMovies.length === 0) {
      return movies.slice(0, 5);
    }

    const genreWeights = new Map<DramaGenre, number>();
    const directors = new Set<string>();

    sourceMovies.forEach((m) => {
      directors.add(m.director);
      m.genres.forEach((g) => {
        genreWeights.set(g, (genreWeights.get(g) || 0) + 1);
      });
    });

    return movies
      .filter((m) => !savedIds.has(m.id))
      .map((m) => {
        const genreScore = m.genres.reduce((sum, g) => sum + (genreWeights.get(g) || 0), 0);
        const directorBoost = directors.has(m.director) ? 3 : 0;
        return { movie: m, score: genreScore * 4 + directorBoost + m.rating * 0.5 };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map((entry) => entry.movie);
  }, [movies, watchlistIds, favoriteIds, watchedIds]);

  const activeList =
    subTab === 'watchlist' ? watchlistMovies : subTab === 'favorites' ? favoriteMovies : watchedMovies;

  return (
    <div className="space-y-12 pb-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
            My Watchlist
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 mt-1.5">
            Save films to watch later, keep your all-time favourites, and track dramas you have seen.
          </p>
        </div>

        {/* Segmented Sub-Tab Controls */}
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#0D0D10] border border-white/10 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setSubTab('watchlist')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'watchlist' ? 'bg-[#F5C518] text-black' : 'text-zinc-300 hover:text-white'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Watchlist</span>
            <span className="font-mono tabular-nums">({watchlistMovies.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('favorites')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'favorites' ? 'bg-[#F5C518] text-black' : 'text-zinc-300 hover:text-white'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>Favourites</span>
            <span className="font-mono tabular-nums">({favoriteMovies.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('watched')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'watched' ? 'bg-[#F5C518] text-black' : 'text-zinc-300 hover:text-white'
            }`}
          >
            <Check className="w-3.5 h-3.5" />
            <span>Watched</span>
            <span className="font-mono tabular-nums">({watchedMovies.length})</span>
          </button>
        </div>
      </div>

      {/* Active List Content */}
      {activeList.length === 0 ? (
        <div className="rounded-2xl bg-[#0D0D10] border border-white/10 p-10 sm:p-12 text-center space-y-4">
          <h2 className="font-display text-2xl font-semibold text-white">
            {subTab === 'watchlist'
              ? 'Your personal watchlist is empty'
              : subTab === 'favorites'
              ? 'No favourite movies saved yet'
              : 'You have not marked any movies as watched yet'}
          </h2>
          <p className="text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
            {subTab === 'watchlist'
              ? 'Tap the bookmark icon on any drama movie to save it here for your next movie night.'
              : subTab === 'favorites'
              ? 'Tap the heart icon on films you love to build your personal hall of favourites.'
              : 'Open any movie and click "Mark as Watched" to record your viewing history and personal star rating.'}
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => onNavigate('movies')}
              className="px-5 py-2.5 rounded-lg bg-[#F5C518] text-black text-sm font-semibold hover:bg-[#FFD84D] transition-colors"
            >
              Browse English Dramas
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {activeList.map((movie) => {
            const watchedEntry = watchedEntries.find((w) => w.movieId === movie.id);
            const isWatched = Boolean(watchedEntry);

            return (
              <div key={movie.id} className="flex flex-col gap-2.5">
                <MovieCard
                  movie={movie}
                  isInWatchlist={watchlistIds.includes(movie.id)}
                  isFavorite={favoriteIds.includes(movie.id)}
                  isWatched={isWatched}
                  onSelect={onSelectMovie}
                  onToggleWatchlist={onToggleWatchlist}
                  onToggleFavorite={onToggleFavorite}
                />

                {/* Watched Toggle & Personal Rating Strip */}
                <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#0D0D10] border border-white/10">
                  <button
                    type="button"
                    onClick={() => onToggleWatched(movie.id)}
                    className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors ${
                      isWatched ? 'text-[#FFD84D]' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{isWatched ? 'Watched' : 'Mark as Watched'}</span>
                  </button>

                  {isWatched && (
                    <div className="flex items-center gap-0.5" aria-label={`Rate ${movie.title}`}>
                      {[1, 2, 3, 4, 5].map((starVal) => {
                        const active = (watchedEntry?.personalRating || 0) >= starVal;
                        return (
                          <button
                            key={starVal}
                            type="button"
                            aria-label={`Rate ${starVal} out of 5 stars`}
                            onClick={() => onRateWatched(movie.id, starVal)}
                            className="p-0.5 transition-transform hover:scale-110"
                          >
                            <Star
                              className={`w-3.5 h-3.5 ${
                                active ? 'fill-[#F5C518] text-[#F5C518]' : 'text-zinc-600 hover:text-zinc-300'
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Discover Similar Movies */}
      <section className="space-y-5 pt-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-white/10">
          <Compass className="w-5 h-5 text-[#F5C518] shrink-0" />
          <div>
            <h2 className="font-display text-2xl font-semibold text-white tracking-tight">
              Discover Similar Movies
            </h2>
            <p className="text-sm text-zinc-400 mt-0.5">
              {watchlistIds.length + favoriteIds.length + watchedIds.length > 0
                ? 'Handpicked dramas sharing directors, genres, and tones with your saved films.'
                : 'Start with these acclaimed English dramas to shape your personal recommendations.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {similarMovies.map((movie) => (
            <MovieCard
              key={`similar-${movie.id}`}
              movie={movie}
              isInWatchlist={watchlistIds.includes(movie.id)}
              isFavorite={favoriteIds.includes(movie.id)}
              isWatched={watchedIds.includes(movie.id)}
              onSelect={onSelectMovie}
              onToggleWatchlist={onToggleWatchlist}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      </section>
    </div>
  );
};
