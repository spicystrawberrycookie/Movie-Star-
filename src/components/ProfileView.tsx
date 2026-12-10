import React, { useEffect, useMemo, useState } from 'react';
import { Check, RotateCcw, User } from 'lucide-react';
import { ALL_DRAMA_GENRES } from '../data/movies';
import type { DramaGenre, Movie, UserProfile, WatchedEntry } from '../types/movie';

interface ProfileViewProps {
  profile: UserProfile;
  movies: Movie[];
  watchlistIds: string[];
  favoriteIds: string[];
  watchedEntries: WatchedEntry[];
  onUpdateProfile: (next: UserProfile) => void;
  onResetLibrary: () => void;
}

const REGIONS: UserProfile['region'][] = [
  'United States',
  'United Kingdom',
  'Canada',
  'Australia',
  'Global',
];

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  movies,
  watchlistIds,
  favoriteIds,
  watchedEntries,
  onUpdateProfile,
  onResetLibrary,
}) => {
  const [nameInput, setNameInput] = useState(profile.name);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setNameInput(profile.name);
  }, [profile.name]);

  const totalWatchHours = useMemo(() => {
    const watchedIds = new Set(watchedEntries.map((w) => w.movieId));
    const totalMinutes = movies
      .filter((m) => watchedIds.has(m.id))
      .reduce((sum, m) => sum + m.durationMinutes, 0);
    return (totalMinutes / 60).toFixed(1);
  }, [movies, watchedEntries]);

  const toggleGenre = (genre: DramaGenre) => {
    const exists = profile.favoriteGenres.includes(genre);
    const nextGenres = exists
      ? profile.favoriteGenres.filter((g) => g !== genre)
      : [...profile.favoriteGenres, genre];
    onUpdateProfile({ ...profile, favoriteGenres: nextGenres });
  };

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim() || 'Cinema Member';
    onUpdateProfile({ ...profile, name: cleaned });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-16">
      <div className="pb-5 border-b border-white/10 flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-[#F5C518]/15 border border-[#F5C518]/50 flex items-center justify-center shrink-0">
          <User className="w-7 h-7 text-[#FFD84D]" />
        </div>
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
            {profile.name}
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Personalize your English drama preferences and preferred discovery region.
          </p>
        </div>
      </div>

      {/* Personal Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Watchlist Saved', value: String(watchlistIds.length) },
          { label: 'Favourites', value: String(favoriteIds.length) },
          { label: 'Movies Watched', value: String(watchedEntries.length) },
          { label: 'Hours Watched', value: `${totalWatchHours}h` },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl bg-[#0D0D10] border border-white/10 p-4 space-y-1"
          >
            <p className="text-xs text-zinc-400">{stat.label}</p>
            <p className="font-mono text-2xl font-semibold text-[#FFD84D] tabular-nums">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Member Details & Region */}
      <section className="rounded-2xl bg-[#0D0D10] border border-white/10 p-6 space-y-6">
        <h2 className="font-display text-xl font-semibold text-white">Profile Settings</h2>

        <form onSubmit={handleSaveName} className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label htmlFor="profile-name" className="block text-xs text-zinc-400 mb-1.5">
              Display Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              maxLength={40}
              className="w-full rounded-lg bg-[#050505] border border-white/15 focus:border-[#F5C518] px-3.5 py-2.5 text-sm text-white focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#F5C518] text-black text-sm font-semibold hover:bg-[#FFD84D] transition-colors whitespace-nowrap shrink-0"
            >
              Save Name
            </button>
            {savedNotice && (
              <span className="inline-flex items-center gap-1 text-xs text-[#FFD84D]">
                <Check className="w-3.5 h-3.5" />
                Saved
              </span>
            )}
          </div>
        </form>

        <div className="pt-4 border-t border-white/10 space-y-2.5">
          <label htmlFor="profile-region" className="block text-xs text-zinc-400">
            Preferred Drama Catalog Region
          </label>
          <select
            id="profile-region"
            value={profile.region}
            onChange={(e) =>
              onUpdateProfile({ ...profile, region: e.target.value as UserProfile['region'] })
            }
            className="w-full sm:w-72 rounded-lg bg-[#050505] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#F5C518]"
          >
            {REGIONS.map((region) => (
              <option key={region} value={region}>
                {region}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Preferred Drama Genres */}
      <section className="rounded-2xl bg-[#0D0D10] border border-white/10 p-6 space-y-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-white">
            Preferred Drama Genres
          </h2>
          <p className="text-sm text-zinc-400 mt-1">
            Select your favourite genres to personalize Recommended Movies on your Home screen.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {ALL_DRAMA_GENRES.map((genre) => {
            const active = profile.favoriteGenres.includes(genre);
            return (
              <button
                key={genre}
                type="button"
                onClick={() => toggleGenre(genre)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#F5C518] text-black font-semibold'
                    : 'bg-[#050505] text-zinc-300 border border-white/15 hover:border-[#F5C518]/50'
                }`}
              >
                {genre}
              </button>
            );
          })}
        </div>
      </section>

      {/* Library Reset */}
      <section className="rounded-2xl bg-[#0D0D10] border border-white/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">Clear Saved Lists</h2>
          <p className="text-xs text-zinc-400 mt-1">
            Reset your local watchlist, favourites, and watched movie history.
          </p>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#141418] border border-white/15 hover:border-red-400/60 text-xs font-medium text-zinc-200 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Watchlist Data</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onResetLibrary();
                setConfirmReset(false);
              }}
              className="px-3.5 py-2 rounded-lg bg-red-500 text-white text-xs font-semibold hover:bg-red-400 transition-colors"
            >
              Confirm Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3.5 py-2 rounded-lg bg-[#141418] border border-white/15 text-xs text-zinc-300 hover:text-white"
            >
              Cancel
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
