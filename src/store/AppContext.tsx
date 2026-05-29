import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Article, League } from '../types';
import { LEAGUES } from '../utils/leagueDetector';

const SAVED_KEY = '@pitch:saved_v1';

interface AppState {
  savedArticles: Article[];
  selectedLeague: League;
  isSaved: (id: string) => boolean;
  toggleSave: (article: Article) => void;
  setSelectedLeague: (league: League) => void;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [savedArticles, setSavedArticles] = useState<Article[]>([]);
  const [selectedLeague, setSelectedLeague] = useState<League>(LEAGUES[0]);

  useEffect(() => {
    AsyncStorage.getItem(SAVED_KEY).then(raw => {
      if (raw) {
        try {
          setSavedArticles(JSON.parse(raw));
        } catch {}
      }
    });
  }, []);

  const isSaved = useCallback(
    (id: string) => savedArticles.some(a => a.id === id),
    [savedArticles],
  );

  const toggleSave = useCallback((article: Article) => {
    setSavedArticles(prev => {
      const exists = prev.some(a => a.id === article.id);
      const next = exists
        ? prev.filter(a => a.id !== article.id)
        : [{ ...article }, ...prev];
      AsyncStorage.setItem(SAVED_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return (
    <AppContext.Provider
      value={{ savedArticles, selectedLeague, isSaved, toggleSave, setSelectedLeague }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
