import { League } from '../types';

export const LEAGUES: League[] = [
  {
    id: 'soccer',
    name: 'Soccer',
    color: '#00c853',
    emoji: '⚽',
    searchQuery: 'soccer -NFL -"american football" -rugby -CFB',
  },
  {
    id: 'tennis',
    name: 'Tennis',
    color: '#CDDC39',
    emoji: '🎾',
    searchQuery: 'tennis OR "Grand Slam" OR "ATP Tour" OR "WTA Tour" OR Wimbledon OR "Roland Garros" OR "Australian Open"',
  },
  {
    id: 'f1',
    name: 'F1',
    color: '#FF1801',
    emoji: '🏎️',
    searchQuery: '"Formula 1" OR "Formula One" OR "Grand Prix" OR "F1 championship" OR "F1 driver"',
  },
  {
    id: 'auburn',
    name: 'Auburn',
    color: '#E87722',
    emoji: '🐯',
    searchQuery: '"Auburn University" OR "Auburn Tigers" OR "War Eagle" OR "Auburn football" OR "Auburn basketball"',
  },
  {
    id: 'tech',
    name: 'AI & Tech',
    color: '#7C3AED',
    emoji: '🤖',
    searchQuery: '"artificial intelligence" OR "machine learning" OR OpenAI OR "large language model" OR "generative AI" OR "AI startup"',
  },
  {
    id: 'other',
    name: 'Other',
    color: '#444444',
    emoji: '📰',
    searchQuery: 'news',
  },
];

const CATEGORY_PATTERNS: Record<string, RegExp> = {
  tennis: /tennis|\bwimbledon\b|\batp\b|\bwta\b|grand slam|roland garros|australian open|us open tennis|french open|djokovic|alcaraz|\bsinner\b|medvedev|federer|nadal|swiatek|sabalenka|\bgauff\b/i,
  f1: /formula 1|formula one|grand prix|\bf1\b|verstappen|hamilton|leclerc|lando norris|george russell|fernando alonso|ferrari f1|red bull racing|mercedes f1|mclaren f1|pole position|pit stop|\bfia\b/i,
  auburn: /auburn university|auburn tigers|war eagle|auburn football|auburn basketball|auburn baseball|plainsmen|jordan-hare/i,
  tech: /artificial intelligence|machine learning|openai|chatgpt|large language model|generative ai|\bllm\b|deep learning|\bnvidia\b|silicon valley|google deepmind|anthropic|\bai startup\b|big tech|semiconductor/i,
  soccer: /\bsoccer\b|premier league|la liga|serie a|bundesliga|champions league|europa league|\bmls\b|world cup|\bfifa\b|arsenal|chelsea|liverpool|real madrid|barcelona|manchester united|manchester city|\bpsg\b|juventus/i,
};

// Notable entities shown as "team logos" on each card
const KNOWN_ENTITIES: string[] = [
  // Tennis
  'Djokovic', 'Alcaraz', 'Sinner', 'Medvedev', 'Zverev',
  'Swiatek', 'Sabalenka', 'Gauff', 'Rybakina',
  // F1
  'Verstappen', 'Hamilton', 'Leclerc', 'Norris', 'Russell', 'Alonso',
  'Ferrari', 'Red Bull', 'McLaren', 'Mercedes',
  // Soccer
  'Arsenal', 'Chelsea', 'Liverpool', 'Manchester United', 'Manchester City',
  'Real Madrid', 'Barcelona', 'Bayern Munich', 'PSG', 'Juventus',
  // Tech
  'OpenAI', 'Google', 'Microsoft', 'Apple', 'Meta', 'Nvidia', 'Anthropic',
  // Auburn
  'Auburn',
];

export const ENTITY_COLORS: Record<string, string> = {
  // Tennis (court clay/grass tones)
  'Djokovic':   '#1565C0',
  'Alcaraz':    '#E53935',
  'Sinner':     '#E53935',
  'Swiatek':    '#C62828',
  'Sabalenka':  '#37474F',
  'Gauff':      '#1976D2',
  // F1
  'Ferrari':    '#DC0000',
  'Red Bull':   '#1E3A5F',
  'McLaren':    '#FF8000',
  'Mercedes':   '#00D2BE',
  'Verstappen': '#1E3A5F',
  'Hamilton':   '#00D2BE',
  'Leclerc':    '#DC0000',
  'Norris':     '#FF8000',
  'Russell':    '#00D2BE',
  'Alonso':     '#006F62',
  // Soccer
  'Arsenal':         '#EF0107',
  'Chelsea':         '#034694',
  'Liverpool':       '#C8102E',
  'Manchester United': '#DA291C',
  'Manchester City': '#6CABDD',
  'Real Madrid':     '#FEBE10',
  'Barcelona':       '#A50044',
  'Bayern Munich':   '#DC052D',
  'PSG':             '#003370',
  'Juventus':        '#363636',
  // Tech
  'OpenAI':    '#10A37F',
  'Google':    '#4285F4',
  'Microsoft': '#00A4EF',
  'Apple':     '#555555',
  'Meta':      '#0866FF',
  'Nvidia':    '#76B900',
  'Anthropic': '#D4763B',
  // Auburn
  'Auburn':    '#E87722',
};

export function detectLeague(text: string): string {
  for (const [categoryId, pattern] of Object.entries(CATEGORY_PATTERNS)) {
    if (pattern.test(text)) return categoryId;
  }
  return 'other';
}

export function detectTeams(text: string): string[] {
  return KNOWN_ENTITIES.filter(entity =>
    new RegExp(`\\b${entity.replace(/\s+/g, '\\s+')}\\b`, 'i').test(text)
  ).slice(0, 2);
}

export function getLeague(id: string): League {
  return LEAGUES.find(l => l.id === id) ?? LEAGUES[LEAGUES.length - 1];
}

export function teamColor(name: string): string {
  if (ENTITY_COLORS[name]) return ENTITY_COLORS[name];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const h = Math.abs(hash) % 360;
  return `hsl(${h}, 60%, 40%)`;
}
