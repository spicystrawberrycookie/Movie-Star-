export const DRAMA_GENRES = [
  'Romantic drama',
  'Teen drama',
  'Family drama',
  'Crime drama',
  'Mystery drama',
  'Historical drama',
  'Emotional drama',
  'School drama',
  'Coming-of-age drama',
  'Psychological drama',
  'Thriller drama',
  'Comedy drama',
  'Inspirational drama',
  'Biographical drama',
  'War drama',
  'Action drama',
] as const;

export type DramaGenre = (typeof DRAMA_GENRES)[number];

export type NavTab = 'home' | 'movies' | 'categories' | 'search' | 'watchlist' | 'profile';

export type SortOption = 'popularity' | 'rating' | 'newest' | 'oldest' | 'az';

export type YearEra = 'all' | '1980s-plus' | '1970s' | '1950s-1960s' | '1930s-1940s';

export interface Movie {
  id: string;
  title: string;
  year: number;
  releaseDate: string;
  description: string;
  genres: DramaGenre[];
  primaryGenre: DramaGenre;
  rating: number;
  popularity: number;
  viewsCount: string;
  durationMinutes: number;
  ageRating: string;
  director: string;
  cast: string[];
  country: string;
  language: 'English';
  wikiSlug?: string;
  archiveId?: string;
  isFreeFullMovie?: boolean;
  posterUrl?: string;
  palette: [string, string, string];
  awards?: string;
  tagline?: string;
  isFeatured?: boolean;
  isMovieOfTheDay?: boolean;
  isTrending?: boolean;
  isRecent?: boolean;
  isMostWatched?: boolean;
  source?: 'curated' | 'archive';
}

export interface UserProfile {
  name: string;
  region: 'United States' | 'United Kingdom' | 'Canada' | 'Australia' | 'Global';
  favoriteGenres: DramaGenre[];
}

export interface WatchedEntry {
  movieId: string;
  watchedAt: string;
  personalRating?: number;
}
