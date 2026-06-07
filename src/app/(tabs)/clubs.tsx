import * as Location from 'expo-location';
import { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ClubCard } from '@/components/club-card';
import { getClubs } from '@/lib/api';
import { milesBetween } from '@/lib/format';
import { useData } from '@/hooks/use-data';
import { useTheme } from '@/hooks/use-theme';

export default function ClubsScreen() {
  const colors = useTheme();
  const insets = useSafeAreaInsets();
  const { data: clubs, error, refreshing, refresh } = useData(getClubs);
  const [query, setQuery] = useState('');
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [locating, setLocating] = useState(false);

  const nearMe = async () => {
    if (coords) {
      setCoords(null);
      return;
    }
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude });
    } finally {
      setLocating(false);
    }
  };

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = (clubs ?? []).filter(
      (c) =>
        !q ||
        c.club_name.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q)
    );
    const withMiles = filtered.map((c) => ({
      club: c,
      miles:
        coords && c.latitude !== null && c.longitude !== null
          ? milesBetween(coords.lat, coords.lon, c.latitude, c.longitude)
          : null,
    }));
    withMiles.sort((a, b) => {
      if (coords) {
        if (a.miles === null) return 1;
        if (b.miles === null) return -1;
        return a.miles - b.miles;
      }
      return a.club.club_name.localeCompare(b.club.club_name);
    });
    return withMiles;
  }, [clubs, query, coords]);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={styles.headerRow}>
        <Text style={[styles.heading, { color: colors.text }]}>Clubs</Text>
        <Pressable
          onPress={nearMe}
          disabled={locating}
          style={[
            styles.nearButton,
            {
              backgroundColor: coords ? colors.accent : colors.card,
              borderColor: coords ? colors.accent : colors.border,
            },
          ]}>
          <Text
            style={[
              styles.nearLabel,
              { color: coords ? '#ffffff' : colors.text2 },
            ]}>
            {locating ? 'Locating…' : coords ? 'Near me ✓' : 'Near me'}
          </Text>
        </Pressable>
      </View>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search clubs or neighborhoods"
        placeholderTextColor={colors.muted}
        autoCorrect={false}
        clearButtonMode="while-editing"
        style={[
          styles.search,
          { backgroundColor: colors.card, borderColor: colors.border, color: colors.text },
        ]}
      />
      {error && !clubs && (
        <Text style={[styles.message, { color: colors.muted }]}>
          Couldn’t load clubs. Pull to retry.
        </Text>
      )}
      <FlatList
        data={list}
        keyExtractor={(item) => item.club.id}
        renderItem={({ item }) => (
          <ClubCard club={item.club} milesAway={item.miles} />
        )}
        onRefresh={refresh}
        refreshing={refreshing}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          clubs ? (
            <Text style={[styles.message, { color: colors.muted }]}>
              No clubs match your search.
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
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginTop: 8,
  },
  heading: {
    fontSize: 30,
    fontWeight: '800',
  },
  nearButton: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  nearLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  search: {
    borderRadius: 10,
    borderWidth: 1,
    fontSize: 15,
    marginBottom: 8,
    marginHorizontal: 16,
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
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
