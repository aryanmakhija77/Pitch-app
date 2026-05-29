import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import {
  View,
  FlatList,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  useWindowDimensions,
  ViewToken,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { Article, League } from '../types';
import { COLORS } from '../constants/colors';
import { LEAGUES } from '../utils/leagueDetector';
import { fetchSoccerNews } from '../services/newsApi';
import { generateSummary } from '../services/claudeApi';
import { NewsCard } from '../components/NewsCard';
import { useApp } from '../store/AppContext';

const FILTER_HEIGHT = 50;

export function FeedScreen() {
  const { height: SCREEN_H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const tabBarH = useBottomTabBarHeight();

  const CARD_H = SCREEN_H - insets.top - tabBarH - FILTER_HEIGHT;

  const { isSaved, toggleSave, selectedLeague, setSelectedLeague } = useApp();
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const generatingRef = useRef(new Set<string>());
  const viewConfigRef = useRef({ itemVisiblePercentThreshold: 30 });

  const load = useCallback(
    async (league: League, p: number) => {
      try {
        p === 1 ? setLoading(true) : setLoadingMore(true);
        setError(null);
        const fetched = await fetchSoccerNews(league, p);
        setArticles(prev => (p === 1 ? fetched : [...prev, ...fetched]));
        setPage(p);
      } catch (e: any) {
        setError(e.message ?? 'Failed to load news');
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [],
  );

  useEffect(() => {
    generatingRef.current.clear();
    load(selectedLeague, 1);
  }, [selectedLeague, load]);

  // Stable summary generator — no closure over `articles`
  const requestSummary = useCallback(async (article: Article) => {
    if (generatingRef.current.has(article.id)) return;
    if (article.summary || article.summaryLoading) return;
    generatingRef.current.add(article.id);

    setArticles(prev =>
      prev.map(a => (a.id === article.id ? { ...a, summaryLoading: true } : a)),
    );

    try {
      const summary = await generateSummary(article.title, article.description);
      setArticles(prev =>
        prev.map(a =>
          a.id === article.id
            ? { ...a, summary, summaryLoading: false, summaryError: false }
            : a,
        ),
      );
    } catch {
      setArticles(prev =>
        prev.map(a =>
          a.id === article.id
            ? { ...a, summaryLoading: false, summaryError: true }
            : a,
        ),
      );
    }
  }, []);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      viewableItems.forEach(({ item }) => {
        if (item) requestSummary(item as Article);
      });
    },
  );
  // Keep ref pointing at latest requestSummary without re-creating the ref object
  useEffect(() => {
    onViewableItemsChanged.current = ({ viewableItems }) => {
      viewableItems.forEach(({ item }) => {
        if (item) requestSummary(item as Article);
      });
    };
  }, [requestSummary]);

  const stableOnViewable = useCallback(
    (info: { viewableItems: ViewToken[]; changed: ViewToken[] }) => {
      onViewableItemsChanged.current(info);
    },
    [],
  );

  const getItemLayout = useCallback(
    (_: any, index: number) => ({ length: CARD_H, offset: CARD_H * index, index }),
    [CARD_H],
  );

  const loadMore = useCallback(() => {
    if (!loadingMore) load(selectedLeague, page + 1);
  }, [loadingMore, load, selectedLeague, page]);

  const renderCard = useCallback(
    ({ item }: { item: Article }) => (
      <NewsCard
        article={item}
        height={CARD_H}
        isSaved={isSaved(item.id)}
        onSave={() => toggleSave(item)}
      />
    ),
    [CARD_H, isSaved, toggleSave],
  );

  // ── Filter bar ──────────────────────────────────────────────
  const renderFilter = () => (
    <View style={[styles.filterBar, { marginTop: insets.top }]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterScroll}
      >
        {LEAGUES.filter(l => l.id !== 'other').map(league => {
          const active = selectedLeague.id === league.id;
          return (
            <TouchableOpacity
              key={league.id}
              style={[
                styles.chip,
                active && { borderColor: league.color, backgroundColor: league.color + '22' },
              ]}
              onPress={() => setSelectedLeague(league)}
              activeOpacity={0.75}
            >
              <Text style={styles.chipEmoji}>{league.emoji}</Text>
              <Text style={[styles.chipText, active && { color: COLORS.accent }]}>
                {league.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );

  // ── States ───────────────────────────────────────────────────
  if (loading) {
    return (
      <View style={styles.center}>
        {renderFilter()}
        <View style={styles.loadingBody}>
          <ActivityIndicator size="large" color={COLORS.accent} />
          <Text style={styles.loadingText}>Loading latest soccer news…</Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        {renderFilter()}
        <View style={styles.loadingBody}>
          <Text style={styles.errorTitle}>Couldn't load news</Text>
          <Text style={styles.errorMsg}>{error}</Text>
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={() => load(selectedLeague, 1)}
          >
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (articles.length === 0) {
    return (
      <View style={styles.center}>
        {renderFilter()}
        <View style={styles.loadingBody}>
          <Text style={styles.errorTitle}>No articles found</Text>
          <Text style={styles.errorMsg}>Try a different category</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {renderFilter()}
      <FlatList
        data={articles}
        renderItem={renderCard}
        keyExtractor={item => item.id}
        pagingEnabled
        snapToInterval={CARD_H}
        decelerationRate={Platform.OS === 'ios' ? 'fast' : 0.98}
        showsVerticalScrollIndicator={false}
        getItemLayout={getItemLayout}
        onViewableItemsChanged={stableOnViewable}
        viewabilityConfig={viewConfigRef.current}
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        ListFooterComponent={
          loadingMore ? (
            <View style={[styles.loadingMore, { height: CARD_H }]}>
              <ActivityIndicator color={COLORS.accent} />
            </View>
          ) : null
        }
        removeClippedSubviews
        maxToRenderPerBatch={3}
        windowSize={5}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  filterBar: {
    height: FILTER_HEIGHT,
    justifyContent: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  filterScroll: {
    paddingHorizontal: 12,
    gap: 8,
    alignItems: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 5,
  },
  chipEmoji: {
    fontSize: 13,
  },
  chipText: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  center: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingBody: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    color: COLORS.textMuted,
    fontSize: 14,
    marginTop: 8,
  },
  errorTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '700',
  },
  errorMsg: {
    color: COLORS.textMuted,
    fontSize: 13,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  retryBtn: {
    marginTop: 8,
    paddingHorizontal: 24,
    paddingVertical: 10,
    backgroundColor: COLORS.accent,
    borderRadius: 20,
  },
  retryText: {
    color: COLORS.black,
    fontSize: 14,
    fontWeight: '700',
  },
  loadingMore: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
