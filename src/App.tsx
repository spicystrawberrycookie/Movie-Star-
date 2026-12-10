import { useEffect, useMemo, useState } from 'react';
import { CategoriesView } from './components/CategoriesView';
import { HomeView } from './components/HomeView';
import { MovieDetailModal } from './components/MovieDetailModal';
import { MoviesView } from './components/MoviesView';
import { Navbar } from './components/Navbar';
import { ProfileView } from './components/ProfileView';
import { SearchView } from './components/SearchView';
import { CompactStarMark } from './components/StarLogo';
import { WatchlistView } from './components/WatchlistView';
import { CURATED_MOVIES } from './data/movies';
import type { DramaGenre, Movie, NavTab, UserProfile, WatchedEntry } from './types/movie';

const STORAGE_KEYS = {
  watchlist: 'moviestar_watchlist_v1',
  favorites: 'moviestar_favorites_v1',
  watched: 'moviestar_watched_v1',
  profile: 'moviestar_profile_v1',
};

const DEFAULT_PROFILE: UserProfile = {
  name: 'Cinema Member',
  region: 'United States',
  favoriteGenres: ['Thriller drama', 'Emotional drama', 'Romantic drama'],
};

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function normalizeTitleKey(title: string): string {
  return title
    .toLowerCase()
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/^(a|an|the)\s+/i, '')
    .replace(/[^a-z0-9]/g, '');
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [selectedGenreFromNav, setSelectedGenreFromNav] = useState<DramaGenre | 'all'>('all');
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  const [posterMap, setPosterMap] = useState<Record<string, string>>({});
  const [liveMovies, setLiveMovies] = useState<Movie[]>([]);
  const [livePage, setLivePage] = useState(1);
  const [isLoadingLive, setIsLoadingLive] = useState(false);

  const [watchlistIds, setWatchlistIds] = useState<string[]>(() =>
    readJsonStorage<string[]>(STORAGE_KEYS.watchlist, [])
  );
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    readJsonStorage<string[]>(STORAGE_KEYS.favorites, [])
  );
  const [watchedEntries, setWatchedEntries] = useState<WatchedEntry[]>(() =>
    readJsonStorage<WatchedEntry[]>(STORAGE_KEYS.watched, [])
  );
  const [profile, setProfile] = useState<UserProfile>(() =>
    readJsonStorage<UserProfile>(STORAGE_KEYS.profile, DEFAULT_PROFILE)
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.watchlist, JSON.stringify(watchlistIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [watchlistIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favoriteIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [favoriteIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.watched, JSON.stringify(watchedEntries));
    } catch {
      // Ignore storage quota errors
    }
  }, [watchedEntries]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors
    }
  }, [profile]);

  // Fetch real theatrical front cover posters for all curated movies
  useEffect(() => {
    const items = CURATED_MOVIES.filter((m) => Boolean(m.wikiSlug)).map((m) => ({
      id: m.id,
      wikiSlug: m.wikiSlug,
    }));
    if (items.length === 0) return;

    fetch('/api/movies/posters', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { posters?: Record<string, string> } | null) => {
        if (data?.posters) {
          setPosterMap(data.posters);
        }
      })
      .catch(() => {
        // Fallback posters remain active smoothly
      });
  }, []);

  const fetchLiveAdditions = async (loadMore = false) => {
    const nextPage = loadMore ? livePage + 1 : 1;
    setIsLoadingLive(true);
    try {
      const res = await fetch(
        `/api/movies/live?q=${encodeURIComponent('drama film')}&page=${nextPage}&region=${encodeURIComponent(profile.region)}`
      );
      if (res.ok) {
        const data = (await res.json()) as { movies?: Movie[] };
        if (Array.isArray(data.movies)) {
          const incoming = data.movies;
          setLivePage(nextPage);
          if (loadMore) {
            setLiveMovies((prev) => {
              const seenIds = new Set(prev.map((m) => m.id));
              const added = incoming.filter((m) => !seenIds.has(m.id));
              return [...prev, ...added];
            });
          } else {
            setLiveMovies(incoming);
          }
        }
      }
    } catch {
      // Keep curated archive smoothly when offline
    } finally {
      setIsLoadingLive(false);
    }
  };

  useEffect(() => {
    fetchLiveAdditions(false);
  }, [profile.region]);

  const allMovies = useMemo(() => {
    const enrichedCurated: Movie[] = CURATED_MOVIES.map((m) => ({
      ...m,
      posterUrl: posterMap[m.id] || m.posterUrl,
    }));

    const seenTitles = new Set(enrichedCurated.map((m) => normalizeTitleKey(m.title)));
    const seenArchiveIds = new Set(
      enrichedCurated.map((m) => m.archiveId?.toLowerCase()).filter(Boolean)
    );
    const combined = [...enrichedCurated];

    for (const live of liveMovies) {
      const titleKey = normalizeTitleKey(live.title);
      const archiveKey = live.archiveId?.toLowerCase();
      if (seenTitles.has(titleKey) || (archiveKey && seenArchiveIds.has(archiveKey))) {
        continue;
      }
      seenTitles.add(titleKey);
      if (archiveKey) seenArchiveIds.add(archiveKey);
      combined.push(live);
    }
    return combined;
  }, [posterMap, liveMovies]);

  const watchedIds = useMemo(() => watchedEntries.map((w) => w.movieId), [watchedEntries]);

  const handleToggleWatchlist = (movieId: string) => {
    setWatchlistIds((prev) =>
      prev.includes(movieId) ? prev.filter((id) => id !== movieId) : [...prev, movieId]
    );
  };

  const handleToggleFavorite = (movieId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(movieId) ? prev.filter((id) => id !== movieId) : [...prev, movieId]
    );
  };

  const handleToggleWatched = (movieId: string) => {
    setWatchedEntries((prev) => {
      const exists = prev.some((w) => w.movieId === movieId);
      if (exists) return prev.filter((w) => w.movieId !== movieId);
      return [...prev, { movieId, watchedAt: new Date().toISOString() }];
    });
  };

  const handleRateWatched = (movieId: string, rating: number) => {
    setWatchedEntries((prev) =>
      prev.map((entry) =>
        entry.movieId === movieId ? { ...entry, personalRating: rating } : entry
      )
    );
  };

  const handleNavigate = (tab: NavTab, genreFilter?: DramaGenre) => {
    if (genreFilter) {
      setSelectedGenreFromNav(genreFilter);
    } else if (tab === 'movies') {
      setSelectedGenreFromNav('all');
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetLibrary = () => {
    setWatchlistIds([]);
    setFavoriteIds([]);
    setWatchedEntries([]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#050505] text-[#FAFAFA]">
      <Navbar
        activeTab={activeTab}
        onSelectTab={(tab) => handleNavigate(tab)}
        watchlistCount={watchlistIds.length}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-20 md:pb-8">
        {activeTab === 'home' && (
          <HomeView
            movies={allMovies}
            watchlistIds={watchlistIds}
            favoriteIds={favoriteIds}
            watchedIds={watchedIds}
            preferredGenres={profile.favoriteGenres}
            onSelectMovie={setSelectedMovie}
            onToggleWatchlist={handleToggleWatchlist}
            onToggleFavorite={handleToggleFavorite}
            onNavigate={handleNavigate}
          />
        )}

        {activeTab === 'movies' && (
          <MoviesView
            movies={allMovies}
            initialGenre={selectedGenreFromNav}
            watchlistIds={watchlistIds}
            favoriteIds={favoriteIds}
            watchedIds={watchedIds}
            isLoadingLive={isLoadingLive}
            onRefreshLiveCatalog={() => fetchLiveAdditions(true)}
            onSelectMovie={setSelectedMovie}
            onToggleWatchlist={handleToggleWatchlist}
            onToggleFavorite={handleToggleFavorite}
          />
        )}

        {activeTab === 'categories' && (
          <CategoriesView
            movies={allMovies}
            watchlistIds={watchlistIds}
            favoriteIds={favoriteIds}
            watchedIds={watchedIds}
            onSelectMovie={setSelectedMovie}
            onToggleWatchlist={handleToggleWatchlist}
            onToggleFavorite={handleToggleFavorite}
          />
        )}

        {activeTab === 'search' && (
          <SearchView
            movies={allMovies}
            region={profile.region}
            watchlistIds={watchlistIds}
            favoriteIds={favoriteIds}
            watchedIds={watchedIds}
            onSelectMovie={setSelectedMovie}
            onToggleWatchlist={handleToggleWatchlist}
            onToggleFavorite={handleToggleFavorite}
          />
        )}

        {activeTab === 'watchlist' && (
          <WatchlistView
            movies={allMovies}
            watchlistIds={watchlistIds}
            favoriteIds={favoriteIds}
            watchedEntries={watchedEntries}
            onSelectMovie={setSelectedMovie}
            onToggleWatchlist={handleToggleWatchlist}
            onToggleFavorite={handleToggleFavorite}
            onToggleWatched={handleToggleWatched}
            onRateWatched={handleRateWatched}
            onNavigate={(tab) => handleNavigate(tab)}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            profile={profile}
            movies={allMovies}
            watchlistIds={watchlistIds}
            favoriteIds={favoriteIds}
            watchedEntries={watchedEntries}
            onUpdateProfile={setProfile}
            onResetLibrary={handleResetLibrary}
          />
        )}
      </main>

      <footer className="border-t border-white/10 bg-[#050505] py-8 mb-14 md:mb-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-400">
          <div className="flex items-center gap-2.5">
            <CompactStarMark />
            <span className="font-display font-semibold tracking-[0.18em] text-[#FFD84D]">
              MOVIE STAR
            </span>
            <span aria-hidden="true">·</span>
            <span>English-Language Drama Cinema</span>
          </div>
          <p className="text-center sm:text-right">
            Every English-language drama in MOVIE STAR streams in full directly inside the built-in player with no sign-in required.
          </p>
        </div>
      </footer>

      {selectedMovie && (
        <MovieDetailModal
          movie={selectedMovie}
          allMovies={allMovies}
          watchlistIds={watchlistIds}
          favoriteIds={favoriteIds}
          watchedEntries={watchedEntries}
          onClose={() => setSelectedMovie(null)}
          onSelectMovie={setSelectedMovie}
          onToggleWatchlist={handleToggleWatchlist}
          onToggleFavorite={handleToggleFavorite}
          onToggleWatched={handleToggleWatched}
          onRateWatched={handleRateWatched}
        />
      )}
    </div>
  );
}
