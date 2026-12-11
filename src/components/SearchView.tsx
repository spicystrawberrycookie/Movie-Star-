import React, { useEffect, useMemo, useState } from 'react';
import { Loader2, Search, X } from 'lucide-react';
import type { Movie, UserProfile } from '../types/movie';
import { MovieCard } from './MovieCard';

interface SearchViewProps {
  movies: Movie[];
  region: UserProfile['region'];
  watchlistIds: string[];
  favoriteIds: string[];
  watchedIds: string[];
  onSelectMovie: (movie: Movie) => void;
  onToggleWatchlist: (movieId: string) => void;
  onToggleFavorite: (movieId: string) => void;
}

const SUGGESTED_QUERIES = [
  'Cary Grant',
  'Audrey Hepburn',
  'Kirk Douglas',
  'Elizabeth Taylor',
  'Thriller drama',
  'Romantic drama',
  '1970',
  'Comedy drama',
];

export const SearchView: React.FC<SearchViewProps> = ({
  movies,
  region,
  watchlistIds,
  favoriteIds,
  watchedIds,
  onSelectMovie,
  onToggleWatchlist,
  onToggleFavorite,
}) => {
  const [query, setQuery] = useState('');
  const [liveResults, setLiveResults] = useState<Movie[]>([]);
  const [isSearchingLive, setIsSearchingLive] = useState(false);

  const localResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return movies.slice(0, 10);

    return movies.filter((m) => {
      return (
        m.title.toLowerCase().includes(q) ||
        m.director.toLowerCase().includes(q) ||
        m.cast.some((actor) => actor.toLowerCase().includes(q)) ||
        m.genres.some((g) => g.toLowerCase().includes(q)) ||
        m.country.toLowerCase().includes(q) ||
        String(m.year).includes(q)
      );
    });
  }, [movies, query]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setLiveResults([]);
      setIsSearchingLive(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsSearchingLive(true);
      try {
        const res = await fetch(
          `/api/movies/live?q=${encodeURIComponent(trimmed)}&region=${encodeURIComponent(region)}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = (await res.json()) as { movies?: Movie[] };
          setLiveResults(Array.isArray(data.movies) ? data.movies : []);
        }
      } catch {
        // Offline or aborted; keep local results cleanly
      } finally {
        setIsSearchingLive(false);
      }
    }, 320);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, region]);

  const combinedResults = useMemo(() => {
    const normalize = (t: string) =>
      t
        .toLowerCase()
        .replace(/\s*\([^)]*\)/g, '')
        .replace(/^(a|an|the)\s+/i, '')
        .replace(/[^a-z0-9]/g, '');

    const seenTitles = new Set(localResults.map((m) => normalize(m.title)));
    const seenArchiveIds = new Set(
      localResults.map((m) => m.archiveId?.toLowerCase()).filter(Boolean)
    );
    const merged = [...localResults];

    for (const live of liveResults) {
      const titleKey = normalize(live.title);
      const archiveKey = live.archiveId?.toLowerCase();
      if (seenTitles.has(titleKey) || (archiveKey && seenArchiveIds.has(archiveKey))) {
        continue;
      }
      seenTitles.add(titleKey);
      if (archiveKey) seenArchiveIds.add(archiveKey);
      merged.push(live);
    }
    return merged;
  }, [localResults, liveResults]);

  return (
    <div className="space-y-8 pb-16">
      <div className="pb-5 border-b border-white/10">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
          Search Drama Movies
        </h1>
        <p className="text-sm sm:text-base text-zinc-400 mt-1.5">
          Search across titles, actors, directors, release years, and all 16 drama genres.
        </p>
      </div>

      {/* Search Input Bar */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="w-5 h-5 text-[#F5C518] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by movie title, actor, director, or genre..."
            aria-label="Search English drama movies"
            className="w-full rounded-xl bg-[#0D0D10] border border-white/15 focus:border-[#F5C518] pl-12 pr-12 py-4 text-base text-white placeholder:text-zinc-500 focus:outline-none transition-colors"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search query"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Quick Search Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-zinc-500 mr-1">Try searching:</span>
          {SUGGESTED_QUERIES.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => setQuery(sample)}
              className="px-3 py-1.5 rounded-lg bg-[#0D0D10] border border-white/10 hover:border-[#F5C518]/60 text-xs text-zinc-300 hover:text-[#FFD84D] transition-colors whitespace-nowrap shrink-0"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-sm text-zinc-400">
        <span>
          {query.trim()
            ? `Showing ${combinedResults.length} results for "${query.trim()}"`
            : 'Popular English drama suggestions'}
        </span>
        {isSearchingLive && (
          <span className="inline-flex items-center gap-2 text-xs text-[#FFD84D]">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Searching live movie catalog...</span>
          </span>
        )}
      </div>

      {combinedResults.length === 0 ? (
        <div className="rounded-xl bg-[#0D0D10] border border-white/10 p-12 text-center space-y-2">
          <p className="font-display text-xl text-white">No English drama movies found</p>
          <p className="text-sm text-zinc-400">
            Try searching another title, actor, director, or genre keyword.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
          {combinedResults.map((movie) => (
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
