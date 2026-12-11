import React, { useEffect, useMemo, useState } from 'react';
import { RefreshCw, SlidersHorizontal } from 'lucide-react';
import { ALL_DRAMA_GENRES } from '../data/movies';
import type { DramaGenre, Movie, SortOption, YearEra } from '../types/movie';
import { MovieCard } from './MovieCard';

interface MoviesViewProps {
  movies: Movie[];
  initialGenre?: DramaGenre | 'all';
  watchlistIds: string[];
  favoriteIds: string[];
  watchedIds: string[];
  isLoadingLive: boolean;
  onRefreshLiveCatalog: () => void;
  onSelectMovie: (movie: Movie) => void;
  onToggleWatchlist: (movieId: string) => void;
  onToggleFavorite: (movieId: string) => void;
}

const ERA_OPTIONS: Array<{ id: YearEra; label: string }> = [
  { id: 'all', label: 'All Years' },
  { id: '1980s-plus', label: '1980s–2000s' },
  { id: '1970s', label: '1970s' },
  { id: '1950s-1960s', label: '1950s–1960s' },
  { id: '1930s-1940s', label: '1930s–1940s' },
];

const SORT_OPTIONS: Array<{ id: SortOption; label: string }> = [
  { id: 'popularity', label: 'Popularity' },
  { id: 'rating', label: 'Highest Rating' },
  { id: 'newest', label: 'Release Year (Newest)' },
  { id: 'oldest', label: 'Release Year (Oldest)' },
  { id: 'az', label: 'Title (A–Z)' },
];

export const MoviesView: React.FC<MoviesViewProps> = ({
  movies,
  initialGenre = 'all',
  watchlistIds,
  favoriteIds,
  watchedIds,
  isLoadingLive,
  onRefreshLiveCatalog,
  onSelectMovie,
  onToggleWatchlist,
  onToggleFavorite,
}) => {
  const [selectedGenre, setSelectedGenre] = useState<DramaGenre | 'all'>(initialGenre);
  const [selectedEra, setSelectedEra] = useState<YearEra>('all');
  const [sortBy, setSortBy] = useState<SortOption>('popularity');
  const [selectedCountry, setSelectedCountry] = useState<string>('all');

  useEffect(() => {
    setSelectedGenre(initialGenre);
  }, [initialGenre]);

  const countries = useMemo(() => {
    const set = new Set<string>();
    movies.forEach((m) => {
      m.country.split('/').forEach((part) => {
        const clean = part.replace(/\(.*?\)/g, '').trim();
        if (clean) set.add(clean);
      });
    });
    return ['all', ...Array.from(set).sort()];
  }, [movies]);

  const filteredMovies = useMemo(() => {
    const matches = movies.filter((movie) => {
      if (selectedGenre !== 'all' && !movie.genres.includes(selectedGenre)) {
        return false;
      }

      if (selectedEra !== 'all') {
        if (selectedEra === '1980s-plus' && movie.year < 1980) return false;
        if (selectedEra === '1970s' && (movie.year < 1970 || movie.year > 1979)) return false;
        if (selectedEra === '1950s-1960s' && (movie.year < 1950 || movie.year > 1969)) return false;
        if (selectedEra === '1930s-1940s' && movie.year >= 1950) return false;
      }

      if (selectedCountry !== 'all' && !movie.country.includes(selectedCountry)) {
        return false;
      }

      return true;
    });

    const sorted = [...matches];
    sorted.sort((a, b) => {
      if (sortBy === 'popularity') return b.popularity - a.popularity;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'newest') return b.year - a.year;
      if (sortBy === 'oldest') return a.year - b.year;
      return a.title.localeCompare(b.title);
    });
    return sorted;
  }, [movies, selectedGenre, selectedEra, selectedCountry, sortBy]);

  const resetFilters = () => {
    setSelectedGenre('all');
    setSelectedEra('all');
    setSelectedCountry('all');
    setSortBy('popularity');
  };

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
            English Drama Archive
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 mt-1.5">
            Every film in this archive streams in full directly inside MOVIE STAR with zero sign-in.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefreshLiveCatalog}
          disabled={isLoadingLive}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#141418] text-white border border-white/15 hover:border-[#F5C518]/60 text-sm font-medium transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
        >
          <RefreshCw className={`w-4 h-4 text-[#F5C518] ${isLoadingLive ? 'animate-spin' : ''}`} />
          <span>{isLoadingLive ? 'Loading More...' : 'Load More Movies'}</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="rounded-xl bg-[#0D0D10] border border-white/10 p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#FFD84D]">
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filter & Sort</span>
          </div>
          <span className="text-xs font-mono tabular-nums text-zinc-400">
            {filteredMovies.length} {filteredMovies.length === 1 ? 'film' : 'films'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label htmlFor="filter-genre" className="block text-xs text-zinc-400 mb-1.5">
              Drama Genre
            </label>
            <select
              id="filter-genre"
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value as DramaGenre | 'all')}
              className="w-full rounded-lg bg-[#050505] border border-white/15 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#F5C518]"
            >
              <option value="all">All Drama Genres</option>
              {ALL_DRAMA_GENRES.map((genre) => (
                <option key={genre} value={genre}>
                  {genre}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-era" className="block text-xs text-zinc-400 mb-1.5">
              Release Year
            </label>
            <select
              id="filter-era"
              value={selectedEra}
              onChange={(e) => setSelectedEra(e.target.value as YearEra)}
              className="w-full rounded-lg bg-[#050505] border border-white/15 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#F5C518]"
            >
              {ERA_OPTIONS.map((era) => (
                <option key={era.id} value={era.id}>
                  {era.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-country" className="block text-xs text-zinc-400 mb-1.5">
              Origin Region
            </label>
            <select
              id="filter-country"
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
              className="w-full rounded-lg bg-[#050505] border border-white/15 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#F5C518]"
            >
              {countries.map((country) => (
                <option key={country} value={country}>
                  {country === 'all' ? 'All English-Language Regions' : country}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-sort" className="block text-xs text-zinc-400 mb-1.5">
              Sort Order
            </label>
            <select
              id="filter-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full rounded-lg bg-[#050505] border border-white/15 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#F5C518]"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Movie Grid */}
      {filteredMovies.length === 0 ? (
        <div className="rounded-xl bg-[#0D0D10] border border-white/10 p-12 text-center space-y-3">
          <p className="font-display text-xl text-white">No dramas match those filters</p>
          <p className="text-sm text-zinc-400">
            Try expanding the release year or choosing another English drama genre.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-2 px-4 py-2 rounded-lg bg-[#F5C518] text-black text-sm font-semibold hover:bg-[#FFD84D] transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
          {filteredMovies.map((movie) => (
            <MovieCard
              key={movie.id}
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
      )}
    </div>
  );
};
