import { Article, League, NewsApiResponse } from '../types';
import { detectLeague, detectTeams } from '../utils/leagueDetector';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL?.replace(/\/$/, '');
const NEWS_API_BASE = 'https://newsapi.org/v2';

// ── Databricks backend (preferred when configured) ────────────────────────────

interface BackendResponse {
  status: string;
  totalResults: number;
  page: number;
  articles: Article[];
  message?: string;
}

async function fetchFromBackend(league: League, page: number): Promise<Article[]> {
  const url =
    `${BACKEND_URL}/articles` +
    `?league=${encodeURIComponent(league.id)}` +
    `&page=${page}` +
    `&per_page=10`;

  const response = await fetch(url);
  const data: BackendResponse = await response.json();

  if (!response.ok || data.status !== 'ok') {
    throw new Error(data.message || `Backend error ${response.status}`);
  }

  // Backend already generates summaries — mark them as ready
  return data.articles.map(a => ({
    ...a,
    summaryLoading: false,
    summaryError: !a.summary,
  }));
}

// ── Direct NewsAPI fallback (used when EXPO_PUBLIC_BACKEND_URL is not set) ────

async function fetchFromNewsApi(league: League, page: number): Promise<Article[]> {
  const apiKey = process.env.EXPO_PUBLIC_NEWS_API_KEY;
  if (!apiKey || apiKey === 'your_newsapi_key_here') {
    throw new Error('No backend URL and no NewsAPI key configured. Add one of these to .env.');
  }

  const url =
    `${NEWS_API_BASE}/everything` +
    `?q=${encodeURIComponent(league.searchQuery)}` +
    `&language=en` +
    `&sortBy=publishedAt` +
    `&pageSize=10` +
    `&page=${page}` +
    `&apiKey=${apiKey}`;

  const response = await fetch(url);
  const data: NewsApiResponse = await response.json();

  if (!response.ok || data.status !== 'ok') {
    throw new Error(data.message || `NewsAPI error ${response.status}`);
  }

  return data.articles
    .filter(a => a.title && a.title !== '[Removed]' && a.url && a.urlToImage)
    .map((a, i) => {
      const searchText = `${a.title} ${a.description ?? ''}`;
      return {
        id: `${a.url}-${i}-${page}`,
        title: a.title,
        description: a.description,
        content: a.content,
        url: a.url,
        urlToImage: a.urlToImage,
        publishedAt: a.publishedAt,
        source: a.source,
        author: a.author,
        league: detectLeague(searchText),
        teams: detectTeams(searchText),
        summary: null,
        summaryLoading: false,
        summaryError: false,
      };
    });
}

// ── Public API ─────────────────────────────────────────────────────────────────

export async function fetchSoccerNews(league: League, page = 1): Promise<Article[]> {
  if (BACKEND_URL) {
    return fetchFromBackend(league, page);
  }
  return fetchFromNewsApi(league, page);
}
