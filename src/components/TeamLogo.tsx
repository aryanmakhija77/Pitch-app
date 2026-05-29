import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { teamColor } from '../utils/leagueDetector';

interface Props {
  teamName: string;
  size?: number;
}

export function TeamLogo({ teamName, size = 40 }: Props) {
  const bg = teamColor(teamName);
  const initials = teamName
    .split(/\s+/)
    .map(w => w[0])
    .join('')
    .slice(0, 3)
    .toUpperCase();

  return (
    <View
      style={[
        styles.circle,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: bg },
      ]}
    >
      <Text style={[styles.text, { fontSize: size * 0.34 }]}>{initials}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  text: {
    color: '#fff',
    fontWeight: '800',
    letterSpacing: -0.5,
  },
});
