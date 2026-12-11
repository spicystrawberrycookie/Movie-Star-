import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import type { DramaGenre, Movie } from './src/types/movie.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

interface ArchiveDoc {
  identifier?: string;
  title?: string | string[];
  year?: number | string;
  creator?: string | string[];
  description?: string | string[];
  subject?: string | string[];
  language?: string | string[];
}

const posterCache = new Map<string, string>();
const streamCache = new Map<string, string>();

const GENRE_KEYWORD_MAP: Array<{ genre: DramaGenre; keywords: string[] }> = [
  { genre: 'War drama', keywords: ['war', 'soldier', 'battle', 'army', 'platoon', 'frontline', 'combat'] },
  { genre: 'Biographical drama', keywords: ['biography', 'biopic', 'true story', 'memoir', 'lincoln', 'robinson'] },
  { genre: 'Historical drama', keywords: ['century', 'empire', 'victorian', 'period', 'historical', 'kingdom', 'civil war'] },
  { genre: 'Crime drama', keywords: ['crime', 'detective', 'mob', 'noir', 'gangster', 'murder', 'police', 'robbery', 'heist'] },
  { genre: 'Mystery drama', keywords: ['mystery', 'disappearance', 'sherlock', 'investigation', 'whodunit', 'clue'] },
  { genre: 'Psychological drama', keywords: ['psychological', 'obsession', 'memory', 'trauma', 'identity', 'paranoia'] },
  { genre: 'Thriller drama', keywords: ['thriller', 'suspense', 'conspiracy', 'blackmail', 'assassin', 'spy', 'espionage'] },
  { genre: 'Romantic drama', keywords: ['love', 'romance', 'marriage', 'affair', 'heartbreak', 'lovers', 'bride'] },
  { genre: 'Teen drama', keywords: ['teen', 'teenager', 'high school', 'prom', 'adolescent'] },
  { genre: 'School drama', keywords: ['school', 'teacher', 'professor', 'academy', 'college', 'student', 'campus'] },
  { genre: 'Coming-of-age drama', keywords: ['coming-of-age', 'growing up', 'childhood', 'boyhood', 'girlhood', 'youth'] },
  { genre: 'Family drama', keywords: ['family', 'father', 'mother', 'sister', 'brother', 'daughter', 'son', 'marriage'] },
  { genre: 'Comedy drama', keywords: ['comedy', 'humorous', 'witty', 'satire', 'screwball'] },
  { genre: 'Inspirational drama', keywords: ['inspire', 'inspirational', 'triumph', 'dream', 'courage', 'overcome', 'redemption'] },
  { genre: 'Action drama', keywords: ['action', 'adventure', 'revenge', 'survival', 'escape', 'rescue'] },
  { genre: 'Emotional drama', keywords: ['grief', 'loss', 'heartfelt', 'moving', 'tragedy', 'tearjerker'] },
];

const PALETTES: Array<[string, string, string]> = [
  ['#3B2A10', '#6E4F1A', '#F5C518'],
  ['#182E52', '#284C87', '#FFD84D'],
  ['#3B1014', '#681922', '#F5C518'],
  ['#142B18', '#224A28', '#F5C518'],
  ['#2A173B', '#4A2866', '#FFD84D'],
];

const EXCLUDED_ARCHIVE_PATTERNS = [
  /\bcaligari\b/i,
  /\bnosferatu\b/i,
  /\bsex madness\b/i,
  /\breefer madness\b/i,
  /\bchild bride\b/i,
  /\bchild molester\b/i,
  /\bslaves in bondage\b/i,
  /\bjail bait\b/i,
  /\brealm of the senses\b/i,
  /\bfantastic planet\b/i,
  /\bgiant leeches\b/i,
  /\bplan 9\b/i,
  /\bkillers from space\b/i,
  /\bnaked massacre\b/i,
  /\bsatan'?s cheerleaders\b/i,
  /\bbeyond the valley\b/i,
  /\bhellhole\b/i,
  /\bdriller killer\b/i,
  /\blove camp\b/i,
  /\bdiary of a nudist\b/i,
  /\bvampire\b/i,
  /\bzombie\b/i,
  /\bmonster\b/i,
  /\bfrankenstein\b/i,
  /\bdracula\b/i,
  /\bmummy\b/i,
  /\bhorror\b/i,
  /\bsci-fi\b/i,
  /\bscience fiction\b/i,
  /\balien\b/i,
  /\bflying saucer\b/i,
  /\b20,000 leagues\b/i,
  /\bgulliver\b/i,
  /\bsita sings\b/i,
  /\bblack and white\b/i,
  /\bb&w\b/i,
];

function matchesWholeWord(text: string, kw: string): boolean {
  const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`\\b${escaped}\\b`, 'i').test(text);
}

function inferGenresFromText(text: string): DramaGenre[] {
  const matched: DramaGenre[] = [];
  for (const entry of GENRE_KEYWORD_MAP) {
    if (entry.keywords.some((kw) => matchesWholeWord(text, kw))) {
      matched.push(entry.genre);
    }
  }
  if (matched.length === 0) {
    matched.push('Emotional drama');
  }
  return matched.slice(0, 3);
}

function asSingleText(val?: string | string[]): string {
  if (Array.isArray(val)) return val[0] || '';
  return typeof val === 'string' ? val : '';
}

function stripHtml(text: string): string {
  return text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function mapArchiveDocToMovie(doc: ArchiveDoc, idx: number): Movie | null {
  const id = doc.identifier?.trim();
  const title = asSingleText(doc.title).trim();
  if (!id || !title) return null;

  const subjectText = Array.isArray(doc.subject) ? doc.subject.join(' ') : doc.subject || '';
  const rawDesc = stripHtml(asSingleText(doc.description));
  const rawLang = asSingleText(doc.language).trim();
  if (rawLang && !/^(eng|english)$/i.test(rawLang)) {
    return null;
  }

  const combinedText = `${title} ${subjectText} ${rawDesc}`;
  if (EXCLUDED_ARCHIVE_PATTERNS.some((rx) => rx.test(combinedText))) {
    return null;
  }

  const parsedYear = Number(doc.year);
  if (Number.isFinite(parsedYear) && parsedYear > 0 && parsedYear < 1937) {
    return null;
  }
  const year = Number.isFinite(parsedYear) && parsedYear >= 1937 && parsedYear <= 2026 ? parsedYear : 1965;

  const description =
    rawDesc.length > 24
      ? rawDesc.slice(0, 320)
      : `Full-color English-language feature drama (${title}) available to watch in full inside MOVIE STAR.`;

  const director = asSingleText(doc.creator).trim() || 'Classic Feature Director';
  const genres = inferGenresFromText(`${title} ${subjectText}`);
  const palette = PALETTES[idx % PALETTES.length];

  return {
    id: `archive-${id}`,
    title,
    year,
    releaseDate: `${year}`,
    description,
    genres,
    primaryGenre: genres[0],
    rating: Number((6.7 + ((id.length + idx) % 14) / 10).toFixed(1)),
    popularity: 74 + (idx % 16),
    viewsCount: `${140 + ((idx * 37) % 600)}K`,
    durationMinutes: 85 + ((idx * 7) % 35),
    ageRating: 'PG',
    director,
    cast: ['Feature Drama Cast'],
    country: 'United States / United Kingdom',
    language: 'English',
    archiveId: id,
    isFreeFullMovie: true,
    palette,
    source: 'archive',
  };
}

async function fetchWikipediaPoster(wikiSlug: string): Promise<string | null> {
  if (posterCache.has(wikiSlug)) {
    return posterCache.get(wikiSlug) || null;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(wikiSlug)}`,
      {
        signal: controller.signal,
        headers: { 'User-Agent': 'MovieStarApp/1.0 (https://moviestar.local)' },
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      thumbnail?: { source?: string };
      originalimage?: { source?: string };
    };
    const imgUrl = data.thumbnail?.source || data.originalimage?.source || null;
    if (imgUrl) {
      posterCache.set(wikiSlug, imgUrl);
    }
    return imgUrl;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function resolveArchiveStream(
  archiveId: string
): Promise<{ url: string; fallbackUrl?: string } | null> {
  if (streamCache.has(archiveId)) {
    const cached = streamCache.get(archiveId);
    return cached ? JSON.parse(cached) : null;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  try {
    const res = await fetch(`https://archive.org/metadata/${encodeURIComponent(archiveId)}`, {
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      d1?: string;
      d2?: string;
      server?: string;
      dir?: string;
      files?: Array<{ name?: string; format?: string }>;
    };
    const files = Array.isArray(data.files) ? data.files : [];
    const hdMp4 = files.find((f) => f.name?.endsWith('.mp4') && !f.name.includes('512kb'));
    const liteMp4 = files.find((f) => f.name?.endsWith('.mp4') && f.name.includes('512kb'));
    const primaryFile = hdMp4 || liteMp4;
    if (!primaryFile?.name) return null;

    const buildUrl = (host: string | undefined, fileName: string) =>
      data.dir && host
        ? `https://${host}${data.dir}/${encodeURIComponent(fileName).replace(/%2F/g, '/')}`
        : `https://archive.org/download/${encodeURIComponent(archiveId)}/${encodeURIComponent(fileName)}`;

    const url = buildUrl(data.d1 || data.server, primaryFile.name);
    const fallbackUrl =
      liteMp4?.name && liteMp4.name !== primaryFile.name
        ? buildUrl(data.d2 || data.d1 || data.server, liteMp4.name)
        : `https://archive.org/download/${encodeURIComponent(archiveId)}/${encodeURIComponent(primaryFile.name)}`;

    const payload = { url, fallbackUrl };
    streamCache.set(archiveId, JSON.stringify(payload));
    return payload;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function queryArchivePlayableDramas(term: string, limit = 24, page = 1): Promise<Movie[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6500);
  try {
    const cleanTerm = term.replace(/[^a-zA-Z0-9\s-]/g, ' ').trim() || 'drama';
    const safePage = Math.max(1, Math.min(20, Math.floor(page)));
    const queryStr = `collection:feature_films AND mediatype:movies AND format:MPEG4 AND color:color AND -subject:"black and white" AND year:[1937 TO 2026] AND (${cleanTerm})`;
    const url = new URL('https://archive.org/advancedsearch.php');
    url.searchParams.set('q', queryStr);
    url.searchParams.append('fl[]', 'identifier');
    url.searchParams.append('fl[]', 'title');
    url.searchParams.append('fl[]', 'year');
    url.searchParams.append('fl[]', 'creator');
    url.searchParams.append('fl[]', 'description');
    url.searchParams.append('fl[]', 'subject');
    url.searchParams.append('fl[]', 'language');
    url.searchParams.append('sort[]', 'downloads desc');
    url.searchParams.set('rows', String(limit));
    url.searchParams.set('page', String(safePage));
    url.searchParams.set('output', 'json');

    const resp = await fetch(url.toString(), { signal: controller.signal });
    if (!resp.ok) return [];
    const data = (await resp.json()) as { response?: { docs?: ArchiveDoc[] } };
    const docs = Array.isArray(data.response?.docs) ? data.response.docs : [];

    return docs
      .map((doc, idx) => mapArchiveDocToMovie(doc, idx))
      .filter((m): m is Movie => m !== null);
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

async function createServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'MOVIE STAR API' });
  });

  app.post('/api/movies/posters', async (req, res) => {
    const items = Array.isArray(req.body?.items)
      ? (req.body.items as Array<{ id: string; wikiSlug?: string }>)
      : [];

    const posters: Record<string, string> = {};
    const validItems = items.filter((item) => Boolean(item.id && item.wikiSlug)).slice(0, 60);

    for (let i = 0; i < validItems.length; i += 10) {
      const batch = validItems.slice(i, i + 10);
      await Promise.all(
        batch.map(async (item) => {
          if (!item.wikiSlug) return;
          const url = await fetchWikipediaPoster(item.wikiSlug);
          if (url) {
            posters[item.id] = url;
          }
        })
      );
    }

    res.json({ posters });
  });

  app.get('/api/movies/stream/:archiveId', async (req, res) => {
    const archiveId = req.params.archiveId?.trim();
    if (!archiveId || !/^[a-zA-Z0-9._-]+$/.test(archiveId)) {
      res.status(400).json({ error: 'Invalid archive identifier' });
      return;
    }

    const stream = await resolveArchiveStream(archiveId);
    if (!stream) {
      res.status(404).json({ error: 'Stream temporarily unavailable' });
      return;
    }
    res.json({ archiveId, url: stream.url, fallbackUrl: stream.fallbackUrl });
  });

  app.get('/api/movies/live', async (req, res) => {
    const q = typeof req.query.q === 'string' && req.query.q.trim() ? req.query.q.trim() : 'drama thriller';
    const pageRaw = Number(req.query.page);
    const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? pageRaw : 1;
    const movies = await queryArchivePlayableDramas(q, 24, page);
    res.json({
      query: q,
      page,
      count: movies.length,
      movies,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MOVIE STAR server listening on http://localhost:${PORT}`);
  });
}

createServer();
