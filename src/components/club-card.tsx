import * as WebBrowser from 'expo-web-browser';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Club } from '@/lib/types';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  club: Club;
  milesAway: number | null;
};

export function ClubCard({ club, milesAway }: Props) {
  const colors = useTheme();
  const hasSite = !!club.website_url;
  return (
    <Pressable
      disabled={!hasSite}
      onPress={() => WebBrowser.openBrowserAsync(club.website_url!)}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          opacity: pressed ? 0.7 : 1,
        },
      ]}>
      <View style={styles.topRow}>
        <Text style={[styles.name, { color: colors.text }]} numberOfLines={2}>
          {club.club_name}
        </Text>
        {milesAway !== null && (
          <Text style={[styles.miles, { color: colors.accent }]}>
            {milesAway < 10 ? milesAway.toFixed(1) : Math.round(milesAway)} mi
          </Text>
        )}
      </View>
      <Text style={[styles.location, { color: colors.muted }]}>{club.location}</Text>
      <Text style={[styles.description, { color: colors.text2 }]} numberOfLines={3}>
        {club.description}
      </Text>
      {hasSite && (
        <Text style={[styles.link, { color: colors.accent }]}>Visit website →</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    gap: 4,
    marginBottom: 10,
    marginHorizontal: 16,
    padding: 14,
  },
  topRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
  },
  name: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
  },
  miles: {
    fontSize: 13,
    fontWeight: '700',
  },
  location: {
    fontSize: 13,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
  },
  link: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },
});
