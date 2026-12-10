import React, { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Check, Clock, Flame, Layers, Play, Sparkles, Star, TrendingUp } from 'lucide-react';
import { ALL_DRAMA_GENRES } from '../data/movies';
import type { DramaGenre, Movie, NavTab } from '../types/movie';
import { MovieCard } from './MovieCard';
import { MoviePoster } from './MoviePoster';
import { StarLogo } from './StarLogo';

interface HomeViewProps {
  movies: Movie[];
  watchlistIds: string[];
  favoriteIds: string[];
  watchedIds: string[];
  preferredGenres: DramaGenre[];
  onSelectMovie: (movie: Movie) => void;
  onToggleWatchlist: (movieId: string) => void;
  onToggleFavorite: (movieId: string) => void;
  onNavigate: (tab: NavTab, genreFilter?: DramaGenre) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  movies,
  watchlistIds,
  favoriteIds,
  watchedIds,
  preferredGenres,
  onSelectMovie,
  onToggleWatchlist,
  onToggleFavorite,
  onNavigate,
}) => {
  const featuredCandidates = useMemo(
    () => (movies.filter((m) => m.isFeatured).length > 0 ? movies.filter((m) => m.isFeatured) : movies.slice(0, 2)),
    [movies]
  );
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const featuredMovie = featuredCandidates[featuredIndex % featuredCandidates.length];

  const [groupedGenre, setGroupedGenre] = useState<DramaGenre>('Thriller drama');

  const movieOfTheDay = useMemo(
    () => movies.find((m) => m.isMovieOfTheDay) || movies[1] || movies[0],
    [movies]
  );

  const groupedGenreMovies = useMemo(
    () => movies.filter((m) => m.genres.includes(groupedGenre)),
    [movies, groupedGenre]
  );

  const freeFullMovies = useMemo(
    () => movies.filter((m) => m.isFreeFullMovie).slice(0, 5),
    [movies]
  );

  const popularMovies = useMemo(
    () => [...movies].sort((a, b) => b.popularity - a.popularity).slice(0, 5),
    [movies]
  );

  const trendingMovies = useMemo(
    () => movies.filter((m) => m.isTrending).slice(0, 5),
    [movies]
  );

  const recentMovies = useMemo(
    () => [...movies].sort((a, b) => b.year - a.year).slice(0, 5),
    [movies]
  );

  const mostWatchedMovies = useMemo(
    () => movies.filter((m) => m.isMostWatched).slice(0, 5),
    [movies]
  );

  const recommendedMovies = useMemo(() => {
    const savedSet = new Set([...watchlistIds, ...favoriteIds]);
    const savedMovies = movies.filter((m) => savedSet.has(m.id));
    const targetGenres = new Set<DramaGenre>(preferredGenres);
    savedMovies.forEach((m) => m.genres.forEach((g) => targetGenres.add(g)));

    const scored = movies
      .filter((m) => !savedSet.has(m.id))
      .map((m) => {
        const genreOverlap = m.genres.filter((g) => targetGenres.has(g)).length;
        return { movie: m, score: genreOverlap * 10 + m.rating };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map((entry) => entry.movie);

    return scored.length > 0 ? scored : movies.slice(0, 5);
  }, [movies, watchlistIds, favoriteIds, preferredGenres]);

  const renderSection = (
    title: string,
    subtitle: string,
    items: Movie[],
    actionLabel?: string,
    onAction?: () => void
  ) => (
    <section className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-white/10">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-tight">
            {title}
          </h2>
          <p className="text-sm text-zinc-400 mt-1">{subtitle}</p>
        </div>
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#FFD84D] hover:text-white transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span>{actionLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
        {items.map((movie) => (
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
    </section>
  );

  return (
    <div className="space-y-16 pb-16">
      {/* Brand Centerpiece + Featured Movie Showcase */}
      <section className="relative rounded-2xl overflow-hidden bg-[#0B0B0E] border border-white/10">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(245,197,24,0.12)_0%,transparent_55%)] pointer-events-none"
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left: Large Glowing MOVIE STAR Logo + Editorial Intro */}
          <div className="lg:col-span-5 p-6 sm:p-10 flex flex-col items-center lg:items-start justify-center text-center lg:text-left border-b lg:border-b-0 lg:border-r border-white/10">
            <div className="mb-6">
              <StarLogo size="hero" showWordmark />
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white leading-snug text-balance max-w-md">
              World-Class English Drama Cinema
            </h1>
            <p className="mt-3 text-sm sm:text-base text-zinc-400 leading-relaxed max-w-md">
              Explore English-language dramas grouped by genre—from intense thriller dramas to timeless classics you can watch right inside MOVIE STAR with zero sign-in.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <button
                type="button"
                onClick={() => onNavigate('categories')}
                className="px-5 py-2.5 rounded-lg bg-[#F5C518] text-black text-sm font-semibold hover:bg-[#FFD84D] transition-colors whitespace-nowrap shrink-0"
              >
                Browse By Genre
              </button>
              <button
                type="button"
                onClick={() => onNavigate('movies')}
                className="px-5 py-2.5 rounded-lg bg-[#141418] text-white border border-white/15 hover:border-[#F5C518]/60 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
              >
                All Drama Movies
              </button>
            </div>
          </div>

          {/* Right: Featured Movie Spotlight */}
          {featuredMovie && (
            <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between bg-gradient-to-br from-[#12110E] via-[#0B0B0E] to-[#08080A]">
              <div className="flex items-center justify-between gap-4 mb-5">
                <span className="text-xs font-medium uppercase tracking-[0.2em] text-[#FFD84D]">
                  Featured Selection
                </span>

                {featuredCandidates.length > 1 && (
                  <div className="flex items-center gap-2 flex-wrap justify-end">
                    {featuredCandidates.map((cand, idx) => (
                      <button
                        key={cand.id}
                        type="button"
                        onClick={() => setFeaturedIndex(idx)}
                        className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                          idx === featuredIndex % featuredCandidates.length
                            ? 'bg-[#F5C518] text-black'
                            : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                        }`}
                      >
                        {cand.title}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center my-auto">
                <div className="sm:col-span-5">
                  <div
                    onClick={() => onSelectMovie(featuredMovie)}
                    className="aspect-[2/3] w-full max-w-[240px] mx-auto rounded-xl overflow-hidden cursor-pointer border border-white/15 hover:border-[#F5C518]/70 transition-colors shadow-[0_18px_40px_rgba(0,0,0,0.65)]"
                  >
                    <MoviePoster movie={featuredMovie} className="w-full h-full" />
                  </div>
                </div>

                <div className="sm:col-span-7 space-y-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                    <span className="text-[#FFD84D] font-medium">{featuredMovie.primaryGenre}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{featuredMovie.year}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {Math.floor(featuredMovie.durationMinutes / 60)}h {featuredMovie.durationMinutes % 60}m
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#FFD84D]">
                      <Star className="w-3.5 h-3.5 fill-[#F5C518]" />
                      {featuredMovie.rating.toFixed(1)}
                    </span>
                  </div>

                  <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight text-balance">
                    {featuredMovie.title}
                  </h2>

                  {featuredMovie.awards && (
                    <p className="text-xs font-medium text-[#FFF3C4]/90">
                      {featuredMovie.awards}
                    </p>
                  )}

                  <p className="text-sm text-zinc-300 leading-relaxed line-clamp-4">
                    {featuredMovie.description}
                  </p>

                  <div className="text-xs text-zinc-400">
                    Directed by <span className="text-zinc-200 font-medium">{featuredMovie.director}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{featuredMovie.cast.slice(0, 3).join(', ')}</span>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onSelectMovie(featuredMovie)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#F5C518] text-black text-sm font-semibold hover:bg-[#FFD84D] transition-colors whitespace-nowrap shrink-0"
                    >
                      <Play className="w-4 h-4 fill-black" />
                      <span>Watch Movie</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleWatchlist(featuredMovie.id)}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border transition-colors whitespace-nowrap shrink-0 ${
                        watchlistIds.includes(featuredMovie.id)
                          ? 'bg-[#F5C518]/15 border-[#F5C518] text-[#FFD84D]'
                          : 'bg-[#141418] border-white/15 text-white hover:border-[#F5C518]/60'
                      }`}
                    >
                      {watchlistIds.includes(featuredMovie.id) ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>In Watchlist</span>
                        </>
                      ) : (
                        <>
                          <Bookmark className="w-4 h-4" />
                          <span>Save to Watchlist</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Grouped by Drama Genre — Defaulting to Thriller Drama so all Thriller Dramas appear together */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <Layers className="w-5 h-5 text-[#F5C518] shrink-0" />
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-tight">
                {groupedGenre} Collection
              </h2>
              <p className="text-sm text-zinc-400 mt-0.5">
                Every {groupedGenre.toLowerCase()} grouped together in one place ({groupedGenreMovies.length} movies).
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('categories')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#FFD84D] hover:text-white transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span>See all 16 genre collections</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {ALL_DRAMA_GENRES.map((genre) => (
            <button
              key={genre}
              type="button"
              onClick={() => setGroupedGenre(genre)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                groupedGenre === genre
                  ? 'bg-[#F5C518] text-black font-semibold'
                  : 'bg-[#0D0D10] text-zinc-300 border border-white/10 hover:border-[#F5C518]/50'
              }`}
            >
              {genre}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {groupedGenreMovies.map((movie) => (
            <MovieCard
              key={`grouped-${groupedGenre}-${movie.id}`}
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

      {/* Watch Full Movies Free Inside MOVIE STAR (Zero Sign-In) */}
      {freeFullMovies.length > 0 && (
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-white/10">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-tight">
                Watch Full Movies — No Sign-In
              </h2>
              <p className="text-sm text-zinc-400 mt-1">
                Press Watch Movie on any film in MOVIE STAR to start playing the full movie immediately.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('movies')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#FFD84D] hover:text-white transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <span>Browse all {movies.length} movies</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {freeFullMovies.map((movie) => (
              <MovieCard
                key={`free-${movie.id}`}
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
      )}

      {/* Movie of the Day Section */}
      {movieOfTheDay && (
        <section className="rounded-2xl bg-[#0D0D10] border border-[#F5C518]/30 p-6 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4">
              <div
                onClick={() => onSelectMovie(movieOfTheDay)}
                className="aspect-[2/3] w-full max-w-[260px] mx-auto rounded-xl overflow-hidden cursor-pointer border border-white/15 hover:border-[#F5C518] transition-colors shadow-[0_14px_34px_rgba(0,0,0,0.6)]"
              >
                <MoviePoster movie={movieOfTheDay} className="w-full h-full" />
              </div>
            </div>

            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#FFD84D]">
                <Sparkles className="w-4 h-4" />
                <span>Movie of the Day</span>
              </div>

              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
                {movieOfTheDay.title}
              </h2>

              <div className="flex flex-wrap items-center gap-2.5 text-sm text-zinc-400">
                <span>{movieOfTheDay.releaseDate}</span>
                <span aria-hidden="true">·</span>
                <span>{movieOfTheDay.genres.join(' / ')}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-[#FFD84D]">
                  ★ {movieOfTheDay.rating.toFixed(1)}
                </span>
                <span aria-hidden="true">·</span>
                <span>{movieOfTheDay.country}</span>
              </div>

              {movieOfTheDay.tagline && (
                <p className="font-display italic text-lg text-[#FFF3C4]/90">
                  “{movieOfTheDay.tagline}”
                </p>
              )}

              <p className="text-base text-zinc-300 leading-relaxed max-w-2xl">
                {movieOfTheDay.description}
              </p>

              <div className="text-sm text-zinc-400">
                <span>Director: </span>
                <span className="text-white font-medium">{movieOfTheDay.director}</span>
                <span aria-hidden="true"> · </span>
                <span>Starring: </span>
                <span className="text-white font-medium">{movieOfTheDay.cast.join(', ')}</span>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onSelectMovie(movieOfTheDay)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#F5C518] text-black text-sm font-semibold hover:bg-[#FFD84D] transition-colors"
                >
                  <Play className="w-4 h-4 fill-black" />
                  <span>Watch Movie</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleFavorite(movieOfTheDay.id)}
                  className="px-4 py-2.5 rounded-lg bg-[#141418] text-white border border-white/15 hover:border-[#F5C518]/60 text-sm font-medium transition-colors"
                >
                  {favoriteIds.includes(movieOfTheDay.id) ? 'Saved in Favourites' : 'Add to Favourites'}
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Popular English Drama Movies */}
      {renderSection(
        'Popular English Drama Movies',
        'Acclaimed English-language dramas celebrated by critics and audiences worldwide.',
        popularMovies,
        'View all popular',
        () => onNavigate('movies')
      )}

      {/* Trending Movies */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <TrendingUp className="w-5 h-5 text-[#F5C518] shrink-0" />
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-tight">
                Trending Movies
              </h2>
              <p className="text-sm text-zinc-400 mt-0.5">
                Dramas drawing the highest discovery momentum this week.
              </p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {trendingMovies.map((movie) => (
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
      </section>

      {/* Recently Released Drama Movies */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <Clock className="w-5 h-5 text-[#F5C518] shrink-0" />
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-tight">
                Recently Released Drama Movies
              </h2>
              <p className="text-sm text-zinc-400 mt-0.5">
                The most recent eras in our full-length English drama collection.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('movies')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#FFD84D] hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <span>Explore new releases</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {recentMovies.map((movie) => (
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
      </section>

      {/* Most-Watched Movies */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <Flame className="w-5 h-5 text-[#F5C518] shrink-0" />
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-tight">
                Most-Watched Movies
              </h2>
              <p className="text-sm text-zinc-400 mt-0.5">
                Essential dramas returning to audiences across generations.
              </p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {mostWatchedMovies.map((movie) => (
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
      </section>

      {/* Recommended Movies */}
      {renderSection(
        'Recommended Movies',
        watchlistIds.length > 0 || favoriteIds.length > 0
          ? 'Tailored from your saved watchlist, favourites, and preferred drama genres.'
          : 'Curated starting points across thriller, romantic, psychological, and classic English dramas.',
        recommendedMovies,
        'Customize preferences',
        () => onNavigate('profile')
      )}
    </div>
  );
};
