import { Pressable, StyleSheet, Text, View } from 'react-native';

import { DistanceBadge, SurfaceBadge } from '@/components/badge';
import { DistanceOrder } from '@/constants/theme';
import { countdownLabel, formatRaceDate } from '@/lib/format';
import type { Race } from '@/lib/types';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  race: Race;
  onPress: () => void;
};

export function RaceCard({ race, onPress }: Props) {
  const colors = useTheme();
  const distances = [...race.distance].sort(
    (a, b) => DistanceOrder.indexOf(a) - DistanceOrder.indexOf(b)
  );
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          opacity: pressed ? 0.7 : 1,
        },
      ]}>
      <View style={styles.topRow}>
        <Text style={[styles.date, { color: colors.accent }]}>
          {formatRaceDate(race.date)}
        </Text>
        <Text style={[styles.countdown, { color: colors.muted }]}>
          {countdownLabel(race.date)}
        </Text>
      </View>
      <Text style={[styles.name, { color: colors.text }]}>{race.name}</Text>
      <Text style={[styles.city, { color: colors.muted }]}>
        {race.city}, {race.state}
      </Text>
      <View style={styles.badges}>
        {distances.map((d) => (
          <DistanceBadge key={d} label={d} />
        ))}
        <SurfaceBadge surface={race.surface} />
      </View>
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
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  date: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  countdown: {
    fontSize: 13,
  },
  name: {
    fontSize: 17,
    fontWeight: '700',
  },
  city: {
    fontSize: 14,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
});
