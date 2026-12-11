import React, { useMemo, useState } from 'react';
import { ALL_DRAMA_GENRES } from '../data/movies';
import type { DramaGenre, Movie, SortOption, YearEra } from '../types/movie';
import { MovieCard } from './MovieCard';

interface CategoriesViewProps {
  movies: Movie[];
  watchlistIds: string[];
  favoriteIds: string[];
  watchedIds: string[];
  onSelectMovie: (movie: Movie) => void;
  onToggleWatchlist: (movieId: string) => void;
  onToggleFavorite: (movieId: string) => void;
}

const GENRE_DESCRIPTIONS: Record<DramaGenre, string> = {
  'Thriller drama': 'Every suspenseful, high-stakes thriller drama grouped together in one place.',
  'Romantic drama': 'Intimate stories of devotion, longing, and life-defining love.',
  'Teen drama': 'Adolescent crossroads, friendship, identity, and first heartbreak.',
  'Family drama': 'Generational bonds, reckoning, forgiveness, and life at home.',
  'Crime drama': 'Moral tension, investigations, and lives entangled with the law.',
  'Mystery drama': 'Slow-burn secrets, disappearances, and truths unearthed piece by piece.',
  'Historical drama': 'Period epics and pivotal eras brought vividly to the screen.',
  'Emotional drama': 'Deeply moving character portraits that stay with you long after.',
  'School drama': 'Mentors, academies, and transformative moments inside the classroom.',
  'Coming-of-age drama': 'Stories of youth stepping into adulthood and self-discovery.',
  'Psychological drama': 'Inner turmoil, ambition, memory, and the complexity of the human mind.',
  'Comedy drama': 'Sharp wit balanced with poignant warmth and human vulnerability.',
  'Inspirational drama': 'Stories of resilience, courage, and overcoming extraordinary odds.',
  'Biographical drama': 'True lives of visionaries, artists, pioneers, and unsung heroes.',
  'War drama': 'Brotherhood, sacrifice, and humanity amidst global conflict.',
  'Action drama': 'Visceral physical stakes anchored by character-driven drama.',
};

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  movies,
  watchlistIds,
  favoriteIds,
  watchedIds,
  onSelectMovie,
  onToggleWatchlist,
  onToggleFavorite,
}) => {
  const [focusedGenre, setFocusedGenre] = useState<DramaGenre | 'all'>('all');
  const [eraFilter, setEraFilter] = useState<YearEra>('all');
  const [sortBy, setSortBy] = useState<SortOption>('rating');

  const sortMovies = (list: Movie[]) => {
    return [...list]
      .filter((m) => {
        if (eraFilter === '1980s-plus') return m.year >= 1980;
        if (eraFilter === '1970s') return m.year >= 1970 && m.year <= 1979;
        if (eraFilter === '1950s-1960s') return m.year >= 1950 && m.year <= 1969;
        if (eraFilter === '1930s-1940s') return m.year < 1950;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'popularity') return b.popularity - a.popularity;
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'newest') return b.year - a.year;
        if (sortBy === 'oldest') return a.year - b.year;
        return a.title.localeCompare(b.title);
      });
  };

  const genreCounts = useMemo(() => {
    const counts = new Map<DramaGenre, number>();
    ALL_DRAMA_GENRES.forEach((g) => {
      counts.set(g, sortMovies(movies.filter((m) => m.genres.includes(g))).length);
    });
    return counts;
  }, [movies, eraFilter, sortBy]);

  const visibleGenres = useMemo(
    () => (focusedGenre === 'all' ? ALL_DRAMA_GENRES : [focusedGenre]),
    [focusedGenre]
  );

  return (
    <div className="space-y-10 pb-16">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Drama Categories
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 mt-1.5">
            All matching films for every drama genre grouped together cleanly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter category movies by release year"
            value={eraFilter}
            onChange={(e) => setEraFilter(e.target.value as YearEra)}
            className="rounded-lg bg-[#0D0D10] border border-white/15 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#F5C518]"
          >
            <option value="all">All Years</option>
            <option value="1980s-plus">1980s–2000s</option>
            <option value="1970s">1970s</option>
            <option value="1950s-1960s">1950s–1960s</option>
            <option value="1930s-1940s">1930s–1940s</option>
          </select>

          <select
            aria-label="Sort category movies"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="rounded-lg bg-[#0D0D10] border border-white/15 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#F5C518]"
          >
            <option value="rating">Movie Rating</option>
            <option value="popularity">Movie Popularity</option>
            <option value="newest">Release Year (Newest)</option>
            <option value="az">A–Z Movie Titles</option>
          </select>
        </div>
      </div>

      {/* Interactive Genre Selector Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setFocusedGenre('all')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
            focusedGenre === 'all'
              ? 'bg-[#F5C518] text-black'
              : 'bg-[#0D0D10] text-zinc-300 border border-white/10 hover:border-[#F5C518]/50'
          }`}
        >
          All 16 Genres
        </button>

        {ALL_DRAMA_GENRES.map((genre) => (
          <button
            key={genre}
            type="button"
            onClick={() => setFocusedGenre(genre)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              focusedGenre === genre
                ? 'bg-[#F5C518] text-black font-semibold'
                : 'bg-[#0D0D10] text-zinc-300 border border-white/10 hover:border-[#F5C518]/50'
            }`}
          >
            {genre} <span className="font-mono tabular-nums opacity-75">({genreCounts.get(genre) ?? 0})</span>
          </button>
        ))}
      </div>

      {/* Separate Unified Section for Every Drama Genre (All matching movies shown together) */}
      <div className="space-y-12">
        {visibleGenres.every((g) => sortMovies(movies.filter((m) => m.genres.includes(g))).length === 0) ? (
          <div className="rounded-xl bg-[#0D0D10] border border-white/10 p-12 text-center space-y-3">
            <p className="font-display text-xl text-white">No dramas found for this year filter</p>
            <p className="text-sm text-zinc-400">
              Switch back to All Years to view every movie in this genre.
            </p>
            <button
              type="button"
              onClick={() => {
                setEraFilter('all');
                setFocusedGenre('all');
              }}
              className="mt-2 px-4 py-2 rounded-lg bg-[#F5C518] text-black text-sm font-semibold hover:bg-[#FFD84D] transition-colors"
            >
              Show All Years
            </button>
          </div>
        ) : (
          visibleGenres.map((genre) => {
            const genreMovies = sortMovies(movies.filter((m) => m.genres.includes(genre)));
            if (genreMovies.length === 0) return null;

            return (
              <section key={genre} className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-white/10">
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-white tracking-tight">
                      {genre}
                    </h2>
                    <p className="text-sm text-zinc-400 mt-0.5">
                      {GENRE_DESCRIPTIONS[genre]}
                    </p>
                  </div>

                  <span className="text-xs font-mono tabular-nums text-[#FFD84D] shrink-0">
                    {genreMovies.length} {genreMovies.length === 1 ? 'movie' : 'movies'} together
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
                  {genreMovies.map((movie) => (
                    <MovieCard
                      key={`${genre}-${movie.id}`}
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
            );
          })
        )}
      </div>
    </div>
  );
};
