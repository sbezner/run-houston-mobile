import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Chip } from '@/components/chip';
import { RaceCard } from '@/components/race-card';
import { DistanceOrder } from '@/constants/theme';
import { getRaces } from '@/lib/api';
import { addDaysISO, formatRaceDate, monthKey, todayISO } from '@/lib/format';
import type { Race } from '@/lib/types';
import { useData } from '@/hooks/use-data';
import { useTheme } from '@/hooks/use-theme';

const SURFACES = ['road', 'trail', 'track', 'virtual'];

// Mirrors the site's date-window filter (7 is the default there too)
const DATE_WINDOWS: { label: string; days: number | null }[] = [
  { label: 'Next 7 days', days: 7 },
  { label: 'Next 30 days', days: 30 },
  { label: 'Next 60 days', days: 60 },
  { label: 'Next 90 days', days: 90 },
  { label: 'All upcoming', days: null },
];

// Houston metro
const INITIAL_REGION = {
  latitude: 29.76,
  longitude: -95.37,
  latitudeDelta: 1.1,
  longitudeDelta: 1.1,
};

export default function RacesScreen() {
  const colors = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data: races, error, refreshing, refresh } = useData(getRaces);
  const [query, setQuery] = useState('');
  const [distance, setDistance] = useState<string | null>(null);
  const [surface, setSurface] = useState<string | null>(null);
  const [windowDays, setWindowDays] = useState<number | null>(7);
  const [showMap, setShowMap] = useState(false);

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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const cutoff = windowDays !== null ? addDaysISO(todayISO(), windowDays) : null;
    return upcoming.filter(
      (r) =>
        (!cutoff || r.date <= cutoff) &&
        (!q ||
          r.name.toLowerCase().includes(q) ||
          r.city.toLowerCase().includes(q)) &&
        (!distance || r.distance.includes(distance)) &&
        (!surface || r.surface === surface)
    );
  }, [upcoming, query, distance, surface, windowDays]);

  const sections = useMemo(() => {
    const byMonth = new Map<string, Race[]>();
    for (const r of filtered) {
      const key = monthKey(r.date);
      if (!byMonth.has(key)) byMonth.set(key, []);
      byMonth.get(key)!.push(r);
    }
    return [...byMonth.entries()].map(([title, data]) => ({ title, data }));
  }, [filtered]);

  const mappable = useMemo(
    () => filtered.filter((r) => r.latitude !== null && r.longitude !== null),
    [filtered]
  );

  return (
    <View style={[styles.screen, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={styles.headerRow}>
        <Text style={[styles.heading, { color: colors.text }]}>Races</Text>
        <Pressable
          onPress={() => setShowMap(!showMap)}
          hitSlop={8}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.mapToggle,
            {
              backgroundColor: showMap ? colors.accent : colors.card,
              borderColor: showMap ? colors.accent : colors.border,
              opacity: pressed ? 0.6 : 1,
            },
          ]}>
          <Text
            style={[
              styles.mapToggleLabel,
              { color: showMap ? '#ffffff' : colors.text2 },
            ]}>
            {showMap ? 'List' : 'Map'}
          </Text>
        </Pressable>
      </View>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search races or cities"
        placeholderTextColor={colors.muted}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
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
        {DATE_WINDOWS.map((w) => (
          <Chip
            key={w.label}
            label={w.label}
            selected={windowDays === w.days}
            onPress={() => setWindowDays(w.days)}
          />
        ))}
      </ScrollView>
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
      {!races && !error ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : showMap ? (
        <MapView style={styles.map} initialRegion={INITIAL_REGION}>
          {mappable.map((r) => (
            <Marker
              key={r.id}
              coordinate={{ latitude: r.latitude!, longitude: r.longitude! }}
              pinColor={colors.accent}
              title={r.name}
              description={`${formatRaceDate(r.date)} · ${r.distance.join(', ')}`}
              onCalloutPress={() => router.push(`/race/${r.id}`)}
            />
          ))}
        </MapView>
      ) : (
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
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + 76 },
          ]}
          ListEmptyComponent={
            races ? (
              <View style={styles.empty}>
                <Text style={[styles.emptyTitle, { color: colors.text2 }]}>
                  No races found
                </Text>
                <Text style={[styles.emptyBody, { color: colors.muted }]}>
                  Try clearing a filter or changing your search.
                </Text>
              </View>
            ) : null
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginTop: 8,
  },
  heading: {
    fontSize: 31,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  mapToggle: {
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  mapToggleLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  map: {
    flex: 1,
    marginTop: 10,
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
    flexShrink: 0,
    marginTop: 10,
  },
  chipRowContent: {
    gap: 8,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 8,
    marginHorizontal: 16,
    marginTop: 16,
    textTransform: 'uppercase',
  },
  listContent: {
    paddingTop: 4,
  },
  loading: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  message: {
    fontSize: 15,
    marginHorizontal: 16,
    marginTop: 24,
    textAlign: 'center',
  },
  empty: {
    alignItems: 'center',
    gap: 4,
    marginHorizontal: 32,
    marginTop: 56,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600',
  },
  emptyBody: {
    fontSize: 14,
    textAlign: 'center',
  },
});
