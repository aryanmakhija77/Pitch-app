import React, { useCallback } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Article } from '../types';
import { COLORS } from '../constants/colors';
import { LeagueBadge } from './LeagueBadge';
import { TeamLogo } from './TeamLogo';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&q=80';

interface Props {
  article: Article;
  height: number;
  isSaved: boolean;
  onSave: () => void;
}

export const NewsCard = React.memo(function NewsCard({
  article,
  height,
  isSaved,
  onSave,
}: Props) {
  const imageHeight = Math.round(height * 0.52);

  const handleOpen = useCallback(() => {
    Linking.openURL(article.url).catch(() => {});
  }, [article.url]);

  return (
    <View style={[styles.card, { height }]}>
      {/* ── Image ── */}
      <View style={[styles.imageWrap, { height: imageHeight }]}>
        <Image
          source={{ uri: article.urlToImage ?? FALLBACK_IMAGE }}
          style={StyleSheet.absoluteFillObject}
          resizeMode="cover"
        />
        <View style={[StyleSheet.absoluteFillObject, styles.imageOverlay]} />

        {/* top row: badge + save */}
        <View style={styles.topRow}>
          <LeagueBadge leagueId={article.league} />
          <TouchableOpacity
            style={styles.saveBtn}
            onPress={onSave}
            hitSlop={{ top: 12, right: 12, bottom: 12, left: 12 }}
            activeOpacity={0.75}
          >
            <Ionicons
              name={isSaved ? 'bookmark' : 'bookmark-outline'}
              size={21}
              color={isSaved ? COLORS.accent : COLORS.white}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Content ── */}
      <View style={styles.content}>
        {/* Teams row */}
        {article.teams.length >= 2 ? (
          <View style={styles.teamsRow}>
            <View style={styles.teamCell}>
              <TeamLogo teamName={article.teams[0]} size={34} />
              <Text style={styles.teamName} numberOfLines={1}>
                {article.teams[0]}
              </Text>
            </View>
            <Text style={styles.vs}>vs</Text>
            <View style={[styles.teamCell, styles.teamCellRight]}>
              <Text style={[styles.teamName, styles.teamNameRight]} numberOfLines={1}>
                {article.teams[1]}
              </Text>
              <TeamLogo teamName={article.teams[1]} size={34} />
            </View>
          </View>
        ) : article.teams.length === 1 ? (
          <View style={styles.singleTeam}>
            <TeamLogo teamName={article.teams[0]} size={30} />
            <Text style={styles.teamName}>{article.teams[0]}</Text>
          </View>
        ) : (
          <View style={styles.sourceRow}>
            <View style={styles.dot} />
            <Text style={styles.sourceName}>{article.source.name}</Text>
          </View>
        )}

        {/* Headline */}
        <Text style={styles.headline} numberOfLines={3}>
          {article.title}
        </Text>

        {/* Summary */}
        <View style={styles.summaryWrap}>
          {article.summaryLoading ? (
            <View style={styles.summarySpinner}>
              <ActivityIndicator size="small" color={COLORS.accent} />
              <Text style={styles.summarySpinnerText}>Generating summary…</Text>
            </View>
          ) : article.summary ? (
            <Text style={styles.summary}>{article.summary}</Text>
          ) : article.summaryError ? (
            <Text style={[styles.summary, { color: COLORS.textMuted }]}>
              {article.description ?? ''}
            </Text>
          ) : (
            <Text style={styles.summary} numberOfLines={4}>
              {article.description ?? ''}
            </Text>
          )}
        </View>

        {/* Footer */}
        <TouchableOpacity style={styles.footer} onPress={handleOpen} activeOpacity={0.7}>
          <Text style={styles.footerText}>60 words · Tap to read full story ↗</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    width: '100%',
    backgroundColor: COLORS.background,
  },
  imageWrap: {
    width: '100%',
    overflow: 'hidden',
  },
  imageOverlay: {
    backgroundColor: 'rgba(10,10,10,0.35)',
  },
  topRow: {
    position: 'absolute',
    top: 14,
    left: 14,
    right: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  saveBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
    justifyContent: 'space-between',
  },
  teamsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  teamCell: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  teamCellRight: {
    justifyContent: 'flex-end',
  },
  teamName: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    flexShrink: 1,
  },
  teamNameRight: {
    textAlign: 'right',
  },
  vs: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '500',
    marginHorizontal: 10,
  },
  singleTeam: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  sourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.accent,
  },
  sourceName: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  headline: {
    color: COLORS.text,
    fontSize: 21,
    fontWeight: '800',
    lineHeight: 27,
    letterSpacing: -0.4,
    marginBottom: 10,
  },
  summaryWrap: {
    flex: 1,
    marginBottom: 10,
  },
  summary: {
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 22,
  },
  summarySpinner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  summarySpinnerText: {
    color: COLORS.textMuted,
    fontSize: 13,
  },
  footer: {
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.border,
  },
  footerText: {
    color: COLORS.textMuted,
    fontSize: 12,
    letterSpacing: 0.2,
  },
});
