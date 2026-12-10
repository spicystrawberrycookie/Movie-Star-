import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  Heart,
  Loader2,
  Maximize2,
  Play,
  RotateCcw,
  RotateCw,
  Star,
  X,
} from 'lucide-react';
import type { Movie, WatchedEntry } from '../types/movie';
import { MovieCard } from './MovieCard';
import { MoviePoster } from './MoviePoster';

interface MovieDetailModalProps {
  movie: Movie;
  allMovies: Movie[];
  watchlistIds: string[];
  favoriteIds: string[];
  watchedEntries: WatchedEntry[];
  onClose: () => void;
  onSelectMovie: (movie: Movie) => void;
  onToggleWatchlist: (movieId: string) => void;
  onToggleFavorite: (movieId: string) => void;
  onToggleWatched: (movieId: string) => void;
  onRateWatched: (movieId: string, rating: number) => void;
}

export const MovieDetailModal: React.FC<MovieDetailModalProps> = ({
  movie,
  allMovies,
  watchlistIds,
  favoriteIds,
  watchedEntries,
  onClose,
  onSelectMovie,
  onToggleWatchlist,
  onToggleFavorite,
  onToggleWatched,
  onRateWatched,
}) => {
  const [showWatchArea, setShowWatchArea] = useState(false);
  const [streamUrl, setStreamUrl] = useState<string | null>(null);
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);
  const [usedFallback, setUsedFallback] = useState(false);
  const [isLoadingPlayer, setIsLoadingPlayer] = useState(false);
  const [playerError, setPlayerError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<HTMLDivElement | null>(null);
  const activeMovieIdRef = useRef(movie.id);

  useEffect(() => {
    activeMovieIdRef.current = movie.id;
    setShowWatchArea(false);
    setStreamUrl(null);
    setFallbackUrl(null);
    setUsedFallback(false);
    setIsLoadingPlayer(false);
    setPlayerError(null);
    dialogRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [movie.id]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  const isInWatchlist = watchlistIds.includes(movie.id);
  const isFavorite = favoriteIds.includes(movie.id);
  const watchedEntry = watchedEntries.find((w) => w.movieId === movie.id);
  const isWatched = Boolean(watchedEntry);

  const similarMovies = useMemo(() => {
    const movieGenres = new Set(movie.genres);
    return allMovies
      .filter((m) => m.id !== movie.id)
      .map((m) => {
        const overlap = m.genres.filter((g) => movieGenres.has(g)).length;
        const sameDirector = m.director === movie.director ? 2 : 0;
        return { movie: m, score: overlap * 3 + sameDirector + m.rating * 0.2 };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((item) => item.movie);
  }, [allMovies, movie]);

  const handleWatchMovie = async () => {
    const requestedMovieId = movie.id;
    setShowWatchArea(true);
    setPlayerError(null);

    requestAnimationFrame(() => {
      playerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });

    if (!movie.archiveId) {
      setPlayerError('Stream identifier is unavailable for this film.');
      return;
    }

    if (streamUrl) {
      videoRef.current?.play().catch(() => {});
      return;
    }

    setIsLoadingPlayer(true);
    try {
      let resolvedUrl: string | undefined;
      let resolvedFallback: string | undefined;

      try {
        const res = await fetch(`/api/movies/stream/${encodeURIComponent(movie.archiveId)}`);
        if (activeMovieIdRef.current !== requestedMovieId) return;
        if (res.ok) {
          const data = (await res.json()) as { url?: string; fallbackUrl?: string };
          resolvedUrl = data.url;
          resolvedFallback = data.fallbackUrl;
        }
      } catch {
        // Fallback to direct metadata lookup below
      }

      if (!resolvedUrl) {
        const metaRes = await fetch(
          `https://archive.org/metadata/${encodeURIComponent(movie.archiveId)}`
        );
        if (activeMovieIdRef.current !== requestedMovieId) return;
        if (metaRes.ok) {
          const meta = (await metaRes.json()) as {
            d1?: string;
            d2?: string;
            server?: string;
            dir?: string;
            files?: Array<{ name?: string }>;
          };
          const files = Array.isArray(meta.files) ? meta.files : [];
          const hdMp4 = files.find((f) => f.name?.endsWith('.mp4') && !f.name.includes('512kb'));
          const liteMp4 = files.find((f) => f.name?.endsWith('.mp4') && f.name.includes('512kb'));
          const primaryFile = hdMp4 || liteMp4;
          if (primaryFile?.name) {
            const buildUrl = (host: string | undefined, fileName: string) =>
              meta.dir && host
                ? `https://${host}${meta.dir}/${encodeURIComponent(fileName).replace(/%2F/g, '/')}`
                : `https://archive.org/download/${encodeURIComponent(movie.archiveId!)}/${encodeURIComponent(fileName)}`;
            resolvedUrl = buildUrl(meta.d1 || meta.server, primaryFile.name);
            resolvedFallback =
              liteMp4?.name && liteMp4.name !== primaryFile.name
                ? buildUrl(meta.d2 || meta.d1 || meta.server, liteMp4.name)
                : `https://archive.org/download/${encodeURIComponent(movie.archiveId!)}/${encodeURIComponent(primaryFile.name)}`;
          }
        }
      }

      if (activeMovieIdRef.current !== requestedMovieId) return;
      if (resolvedUrl) {
        setStreamUrl(resolvedUrl);
        setFallbackUrl(resolvedFallback || null);
      } else {
        setPlayerError('Video file is unavailable for this film.');
      }
    } catch {
      if (activeMovieIdRef.current === requestedMovieId) {
        setPlayerError('Unable to connect to the movie stream right now.');
      }
    } finally {
      if (activeMovieIdRef.current === requestedMovieId) {
        setIsLoadingPlayer(false);
      }
    }
  };

  const handleVideoError = () => {
    if (!usedFallback && fallbackUrl && fallbackUrl !== streamUrl) {
      setUsedFallback(true);
      setStreamUrl(fallbackUrl);
    } else {
      setPlayerError('This video stream could not be played on your browser.');
    }
  };

  const seekBy = (seconds: number) => {
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = Math.max(0, el.currentTime + seconds);
  };

  const requestFullscreen = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="movie-detail-title"
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md overflow-y-auto p-3 sm:p-6 lg:p-10"
      onClick={onClose}
    >
      <div
        className="relative max-w-5xl mx-auto rounded-2xl bg-[#0B0B0E] border border-white/15 shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          aria-label="Close movie details"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/75 border border-white/20 text-white hover:border-[#F5C518] hover:text-[#FFD84D] flex items-center justify-center transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Hero Section */}
        <div className="p-6 sm:p-8 lg:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Poster */}
          <div className="md:col-span-4">
            <div className="aspect-[2/3] w-full max-w-[280px] mx-auto rounded-xl overflow-hidden border border-white/15 shadow-2xl">
              <MoviePoster movie={movie} className="w-full h-full" />
            </div>
          </div>

          {/* Info Column */}
          <div className="md:col-span-8 space-y-5 pr-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
              <span className="text-[#FFD84D] font-medium">{movie.genres.join(' · ')}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{movie.ageRating}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {Math.floor(movie.durationMinutes / 60)}h {movie.durationMinutes % 60}m
              </span>
            </div>

            <div>
              <h2
                id="movie-detail-title"
                className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight text-balance"
              >
                {movie.title}
              </h2>
              {movie.awards && (
                <p className="text-xs font-medium text-[#FFF3C4] mt-1.5">{movie.awards}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-sm text-zinc-300">
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-[#FFD84D] font-semibold">
                <Star className="w-4 h-4 fill-[#F5C518] text-[#F5C518]" />
                {movie.rating.toFixed(1)} / 10
              </span>
              <span aria-hidden="true" className="text-zinc-600">|</span>
              <span>Release Date: {movie.releaseDate}</span>
              <span aria-hidden="true" className="text-zinc-600">|</span>
              <span>
                {movie.language} · {movie.country}
              </span>
            </div>

            <p className="text-base text-zinc-200 leading-relaxed max-w-2xl">
              {movie.description}
            </p>

            {/* Director & Cast Metadata Grid */}
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-white/10 text-sm">
              <div>
                <dt className="text-xs text-zinc-400 mb-0.5">Director</dt>
                <dd className="text-white font-medium">{movie.director}</dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-400 mb-0.5">Cast Members</dt>
                <dd className="text-white font-medium">{movie.cast.join(', ')}</dd>
              </div>
            </dl>

            {/* Primary Action: Watch Movie directly inside MOVIE STAR */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleWatchMovie}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#F5C518] text-black text-sm font-semibold hover:bg-[#FFD84D] transition-colors whitespace-nowrap shrink-0"
              >
                <Play className="w-4 h-4 fill-black" />
                <span>Watch Movie</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleWatchlist(movie.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border transition-colors whitespace-nowrap shrink-0 ${
                  isInWatchlist
                    ? 'bg-[#F5C518]/15 border-[#F5C518] text-[#FFD84D]'
                    : 'bg-[#141418] border-white/15 text-white hover:border-[#F5C518]/60'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isInWatchlist ? 'fill-[#FFD84D]' : ''}`} />
                <span>{isInWatchlist ? 'In Watchlist' : 'Watchlist'}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleFavorite(movie.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border transition-colors whitespace-nowrap shrink-0 ${
                  isFavorite
                    ? 'bg-[#F5C518]/15 border-[#F5C518] text-[#FFD84D]'
                    : 'bg-[#141418] border-white/15 text-white hover:border-[#F5C518]/60'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFavorite ? 'fill-[#FFD84D]' : ''}`} />
                <span>{isFavorite ? 'Favourited' : 'Favourite'}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleWatched(movie.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border transition-colors whitespace-nowrap shrink-0 ${
                  isWatched
                    ? 'bg-[#F5C518]/15 border-[#F5C518] text-[#FFD84D]'
                    : 'bg-[#141418] border-white/15 text-white hover:border-[#F5C518]/60'
                }`}
              >
                <Check className="w-4 h-4" />
                <span>{isWatched ? 'Watched' : 'Mark as Watched'}</span>
              </button>
            </div>

            {/* Personal Star Rating when Watched */}
            {isWatched && (
              <div className="flex items-center gap-3 pt-1">
                <span className="text-xs text-zinc-400">Your rating:</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((starVal) => {
                    const active = (watchedEntry?.personalRating || 0) >= starVal;
                    return (
                      <button
                        key={starVal}
                        type="button"
                        aria-label={`Rate ${starVal} stars`}
                        onClick={() => onRateWatched(movie.id, starVal)}
                        className="p-0.5"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            active ? 'fill-[#F5C518] text-[#F5C518]' : 'text-zinc-600 hover:text-zinc-300'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Built-In Direct Movie Player */}
        {showWatchArea && (
          <div ref={playerRef} className="px-6 sm:px-8 lg:px-10 pb-8">
            <div className="rounded-xl bg-[#050505] border border-[#F5C518]/45 p-4 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-xl font-semibold text-white">
                    {movie.title} ({movie.year})
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Full movie playing inside MOVIE STAR · No sign-in required
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowWatchArea(false)}
                  className="px-3 py-1.5 rounded-lg bg-[#141418] border border-white/15 text-xs text-zinc-300 hover:text-white"
                >
                  Close Player
                </button>
              </div>

              {isLoadingPlayer ? (
                <div className="aspect-video w-full rounded-lg bg-[#0D0D10] flex flex-col items-center justify-center gap-3 text-zinc-300">
                  <Loader2 className="w-8 h-8 text-[#F5C518] animate-spin" />
                  <p className="text-sm">Loading full movie...</p>
                </div>
              ) : streamUrl ? (
                <div className="space-y-3">
                  <video
                    ref={videoRef}
                    src={streamUrl}
                    controls
                    autoPlay
                    playsInline
                    preload="auto"
                    onError={handleVideoError}
                    className="w-full aspect-video rounded-lg bg-black"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => seekBy(-15)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#141418] border border-white/15 hover:border-[#F5C518]/60 text-xs text-zinc-200"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-[#F5C518]" />
                        <span>Rewind 15s</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => seekBy(15)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#141418] border border-white/15 hover:border-[#F5C518]/60 text-xs text-zinc-200"
                      >
                        <RotateCw className="w-3.5 h-3.5 text-[#F5C518]" />
                        <span>Forward 15s</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={requestFullscreen}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#141418] border border-white/15 hover:border-[#F5C518]/60 text-xs font-medium text-[#FFD84D]"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>Full Screen</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="aspect-video w-full rounded-lg bg-[#0D0D10] flex flex-col items-center justify-center p-6 text-center gap-3">
                  <p className="text-sm text-zinc-200">
                    {playerError || 'Video stream could not be loaded.'}
                  </p>
                  <button
                    type="button"
                    onClick={handleWatchMovie}
                    className="px-4 py-2 rounded-lg bg-[#F5C518] text-black text-xs font-semibold hover:bg-[#FFD84D]"
                  >
                    Retry Stream
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Similar Movies inside Detail Modal */}
        <div className="px-6 sm:px-8 lg:px-10 pb-10 border-t border-white/10 pt-6 space-y-4">
          <h3 className="font-display text-xl font-semibold text-white">Similar Drama Movies</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {similarMovies.map((sim) => (
              <MovieCard
                key={`modal-sim-${sim.id}`}
                movie={sim}
                isInWatchlist={watchlistIds.includes(sim.id)}
                isFavorite={favoriteIds.includes(sim.id)}
                isWatched={watchedEntries.some((w) => w.movieId === sim.id)}
                onSelect={onSelectMovie}
                onToggleWatchlist={onToggleWatchlist}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
