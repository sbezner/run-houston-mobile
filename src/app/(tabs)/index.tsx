import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ScrollView,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Chip } from '@/components/chip';
import { RaceCard } from '@/components/race-card';
import { DistanceOrder } from '@/constants/theme';
import { getRaces } from '@/lib/api';
import { monthKey, todayISO } from '@/lib/format';
import type { Race } from '@/lib/types';
import { useData } from '@/hooks/use-data';
import { useTheme } from '@/hooks/use-theme';

const SURFACES = ['road', 'trail', 'track', 'virtual'];

export default function RacesScreen() {
  const colors = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data: races, error, refreshing, refresh } = useData(getRaces);
  const [query, setQuery] = useState('');
  const [distance, setDistance] = useState<string | null>(null);
  const [surface, setSurface] = useState<string | null>(null);

  const upcoming = useMemo(() => {
    const today = todayISO();
    return (races ?? [])
      .filter((r) => r.date >= today)
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [races]);

  const distanceOptions = useMemo(() => {
    const present = new Set(upcoming.flatMap((r) => r.distance));
    return DistanceOrder.filter((d) => present.has(d));
  }, [upcoming]);

  const sections = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = upcoming.filter(
      (r) =>
        (!q ||
          r.name.toLowerCase().includes(q) ||
          r.city.toLowerCase().includes(q)) &&
        (!distance || r.distance.includes(distance)) &&
        (!surface || r.surface === surface)
    );
    const byMonth = new Map<string, Race[]>();
    for (const r of filtered) {
      const key = monthKey(r.date);
      if (!byMonth.has(key)) byMonth.set(key, []);
      byMonth.get(key)!.push(r);
    }
    return [...byMonth.entries()].map(([title, data]) => ({ title, data }));
  }, [upcoming, query, distance, surface]);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <Text style={[styles.heading, { color: colors.text }]}>Races</Text>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search races or cities"
        placeholderTextColor={colors.muted}
        autoCorrect={false}
        clearButtonMode="while-editing"
        style={[
          styles.search,
          { backgroundColor: colors.card, borderColor: colors.border, color: colors.text },
        ]}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipRow}
        contentContainerStyle={styles.chipRowContent}>
        {distanceOptions.map((d) => (
          <Chip
            key={d}
            label={d}
            selected={distance === d}
            onPress={() => setDistance(distance === d ? null : d)}
          />
        ))}
      </ScrollView>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipRow}
        contentContainerStyle={styles.chipRowContent}>
        {SURFACES.map((s) => (
          <Chip
            key={s}
            label={s}
            selected={surface === s}
            onPress={() => setSurface(surface === s ? null : s)}
          />
        ))}
      </ScrollView>
      {error && !races && (
        <Text style={[styles.message, { color: colors.muted }]}>
          Couldn’t load races. Pull to retry.
        </Text>
      )}
      <SectionList
        sections={sections}
        keyExtractor={(r) => r.id}
        renderItem={({ item }) => (
          <RaceCard race={item} onPress={() => router.push(`/race/${item.id}`)} />
        )}
        renderSectionHeader={({ section }) => (
          <Text style={[styles.sectionHeader, { color: colors.muted }]}>
            {section.title}
          </Text>
        )}
        stickySectionHeadersEnabled={false}
        onRefresh={refresh}
        refreshing={refreshing}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          races ? (
            <Text style={[styles.message, { color: colors.muted }]}>
              No races match your filters.
            </Text>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  heading: {
    fontSize: 30,
    fontWeight: '800',
    marginHorizontal: 16,
    marginTop: 8,
  },
  search: {
    borderRadius: 10,
    borderWidth: 1,
    fontSize: 15,
    marginHorizontal: 16,
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  chipRow: {
    flexGrow: 0,
    marginTop: 10,
  },
  chipRowContent: {
    gap: 8,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
    marginHorizontal: 16,
    marginTop: 14,
    textTransform: 'uppercase',
  },
  listContent: {
    paddingBottom: 24,
    paddingTop: 4,
  },
  message: {
    fontSize: 15,
    marginHorizontal: 16,
    marginTop: 24,
    textAlign: 'center',
  },
});
