import React, { useCallback } from 'react';
import {
  View,
  FlatList,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Linking,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Article } from '../types';
import { COLORS } from '../constants/colors';
import { getLeague } from '../utils/leagueDetector';
import { useApp } from '../store/AppContext';

export function SavedScreen() {
  const { savedArticles, toggleSave } = useApp();
  const insets = useSafeAreaInsets();

  const renderItem = useCallback(
    ({ item }: { item: Article }) => {
      const league = getLeague(item.league);
      return (
        <TouchableOpacity
          style={styles.card}
          onPress={() => Linking.openURL(item.url).catch(() => {})}
          activeOpacity={0.8}
        >
          {item.urlToImage ? (
            <Image source={{ uri: item.urlToImage }} style={styles.thumb} />
          ) : (
            <View style={[styles.thumb, styles.thumbPlaceholder]}>
              <Text style={{ fontSize: 24 }}>{league.emoji}</Text>
            </View>
          )}

          <View style={styles.info}>
            <View style={styles.meta}>
              <View style={[styles.leagueTag, { backgroundColor: league.color + '33' }]}>
                <Text style={[styles.leagueTagText, { color: league.color === '#333333' ? COLORS.textMuted : league.color }]}>
                  {league.emoji} {league.name}
                </Text>
              </View>
            </View>
            <Text style={styles.title} numberOfLines={2}>
              {item.title}
            </Text>
            {item.summary ? (
              <Text style={styles.summary} numberOfLines={2}>
                {item.summary}
              </Text>
            ) : null}
            <Text style={styles.source}>{item.source.name}</Text>
          </View>

          <TouchableOpacity
            style={styles.unsave}
            onPress={() => toggleSave(item)}
            hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
          >
            <Ionicons name="bookmark" size={20} color={COLORS.accent} />
          </TouchableOpacity>
        </TouchableOpacity>
      );
    },
    [toggleSave],
  );

  if (savedArticles.length === 0) {
    return (
      <View style={[styles.empty, { paddingTop: insets.top + 60 }]}>
        <Ionicons name="bookmark-outline" size={64} color={COLORS.border} />
        <Text style={styles.emptyTitle}>No saved articles</Text>
        <Text style={styles.emptyBody}>
          Tap the bookmark icon on any story to save it for later
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={savedArticles}
      renderItem={renderItem}
      keyExtractor={item => item.id}
      style={styles.list}
      contentContainerStyle={[styles.listContent, { paddingTop: insets.top + 12 }]}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    paddingHorizontal: 14,
    paddingBottom: 20,
    gap: 12,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
  },
  thumb: {
    width: 96,
    height: 96,
  },
  thumbPlaceholder: {
    backgroundColor: COLORS.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    padding: 10,
    gap: 4,
    justifyContent: 'center',
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  leagueTag: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  leagueTagText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  title: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
  },
  summary: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 17,
  },
  source: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  unsave: {
    padding: 12,
    justifyContent: 'center',
  },
  empty: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    paddingHorizontal: 40,
    gap: 12,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '700',
    marginTop: 12,
  },
  emptyBody: {
    color: COLORS.textMuted,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 21,
  },
});
