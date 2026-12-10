import React from 'react';
import { Bookmark, Film, Grid3X3, Home, Search, User } from 'lucide-react';
import type { NavTab } from '../types/movie';
import { CompactStarMark } from './StarLogo';

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  watchlistCount: number;
}

const NAV_LINKS: Array<{ id: NavTab; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'movies', label: 'Movies' },
  { id: 'categories', label: 'Categories' },
  { id: 'search', label: 'Search' },
  { id: 'watchlist', label: 'My Watchlist' },
];

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onSelectTab, watchlistCount }) => {
  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#050505]/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="inline-flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C518] rounded-md px-1 py-1"
          >
            <CompactStarMark />
            <span className="font-display text-lg font-bold tracking-[0.16em] bg-gradient-to-r from-white via-[#FFF3C4] to-[#F5C518] bg-clip-text text-transparent">
              MOVIE STAR
            </span>
          </button>

          {/* Zone 2: Single-line text navigation links */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
            {NAV_LINKS.map((link) => {
              const isActive = activeTab === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onSelectTab(link.id)}
                  className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C518] rounded-sm ${
                    isActive ? 'text-[#FFD84D]' : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  <span>{link.label}</span>
                  {link.id === 'watchlist' && watchlistCount > 0 && (
                    <span className="ml-1.5 font-mono text-xs tabular-nums text-[#F5C518]">
                      ({watchlistCount})
                    </span>
                  )}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 -bottom-0.5 h-[2px] bg-gradient-to-r from-[#F5C518] to-[#FFF3C4] transition-opacity duration-150 ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => onSelectTab('profile')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C518] ${
                activeTab === 'profile'
                  ? 'bg-[#F5C518] text-black shadow-[0_0_20px_rgba(245,197,24,0.35)]'
                  : 'bg-[#141418] text-white border border-white/15 hover:border-[#F5C518]/60 hover:text-[#FFD84D]'
              }`}
            >
              <User className="w-4 h-4" />
              <span>Profile</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile bottom bar (compact <= 10% viewport height) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#08080A]/95 backdrop-blur-md border-t border-white/10 px-1 py-1.5"
      >
        <div className="grid grid-cols-6 gap-0.5">
          {[
            { id: 'home' as NavTab, label: 'Home', Icon: Home },
            { id: 'movies' as NavTab, label: 'Movies', Icon: Film },
            { id: 'categories' as NavTab, label: 'Genres', Icon: Grid3X3 },
            { id: 'search' as NavTab, label: 'Search', Icon: Search },
            { id: 'watchlist' as NavTab, label: 'Watchlist', Icon: Bookmark },
            { id: 'profile' as NavTab, label: 'Profile', Icon: User },
          ].map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className={`flex flex-col items-center justify-center min-h-[44px] rounded-lg text-[11px] font-medium transition-colors ${
                  active ? 'text-[#FFD84D]' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span className="truncate max-w-full px-0.5">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
