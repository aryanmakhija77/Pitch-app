import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getLeague } from '../utils/leagueDetector';

interface Props {
  leagueId: string;
}

export function LeagueBadge({ leagueId }: Props) {
  const league = getLeague(leagueId);

  return (
    <View style={[styles.badge, { backgroundColor: league.color + 'cc' }]}>
      <Text style={styles.emoji}>{league.emoji}</Text>
      <Text style={styles.name}>{league.name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    gap: 5,
  },
  emoji: {
    fontSize: 12,
  },
  name: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
