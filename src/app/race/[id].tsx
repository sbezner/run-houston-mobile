import * as ExpoCalendar from 'expo-calendar';
import { Stack, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useMemo } from 'react';
import {
  ActivityIndicator,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';

import { DistanceBadge, SurfaceBadge } from '@/components/badge';
import { DistanceOrder } from '@/constants/theme';
import { getRaces } from '@/lib/api';
import {
  countdownLabel,
  formatRaceDate,
  formatStartTime,
  parseLocalDate,
} from '@/lib/format';
import type { Race } from '@/lib/types';
import { useData } from '@/hooks/use-data';
import { useTheme } from '@/hooks/use-theme';

function openInMaps(race: Race) {
  const label = encodeURIComponent(race.name);
  if (race.latitude !== null && race.longitude !== null) {
    const ll = `${race.latitude},${race.longitude}`;
    Linking.openURL(
      Platform.OS === 'ios'
        ? `https://maps.apple.com/?ll=${ll}&q=${label}`
        : `geo:${ll}?q=${ll}(${label})`
    );
  } else {
    const q = encodeURIComponent(
      [race.address, race.city, race.state, race.zip].filter(Boolean).join(', ')
    );
    Linking.openURL(
      Platform.OS === 'ios'
        ? `https://maps.apple.com/?q=${q}`
        : `geo:0,0?q=${q}`
    );
  }
}

async function addToCalendar(race: Race) {
  const date = parseLocalDate(race.date);
  let startDate = date;
  let endDate = date;
  let allDay = true;
  if (race.start_time) {
    const [h, m] = race.start_time.split(':').map(Number);
    startDate = new Date(date);
    startDate.setHours(h, m);
    endDate = new Date(startDate.getTime() + 3 * 60 * 60 * 1000);
    allDay = false;
  }
  await ExpoCalendar.createEventInCalendarAsync({
    title: race.name,
    startDate,
    endDate,
    allDay,
    location: [race.address, race.city, race.state].filter(Boolean).join(', '),
    notes: race.official_website_url,
  });
}

export default function RaceDetailScreen() {
  const colors = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: races } = useData(getRaces);
  const race = useMemo(
    () => races?.find((r) => r.id === id) ?? null,
    [races, id]
  );

  if (!race) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <Stack.Screen options={{ title: 'Race' }} />
        {races ? (
          <Text style={{ color: colors.muted }}>Race not found.</Text>
        ) : (
          <ActivityIndicator color={colors.accent} />
        )}
      </View>
    );
  }

  const distances = [...race.distance].sort(
    (a, b) => DistanceOrder.indexOf(a) - DistanceOrder.indexOf(b)
  );
  const where = [race.address, race.city, race.state, race.zip]
    .filter((part) => part && part !== 'USA')
    .join(', ');

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: race.name }} />
      <Text style={[styles.name, { color: colors.text }]}>{race.name}</Text>
      <Text style={[styles.date, { color: colors.accent }]}>
        {formatRaceDate(race.date)}
        {race.start_time ? ` · ${formatStartTime(race.start_time)}` : ''}
        {` · ${countdownLabel(race.date)}`}
      </Text>
      {!!where && (
        <Text style={[styles.where, { color: colors.muted }]}>{where}</Text>
      )}
      <View style={styles.badges}>
        {distances.map((d) => (
          <DistanceBadge key={d} label={d} />
        ))}
        <SurfaceBadge surface={race.surface} />
        {race.kid_run && <DistanceBadge label="Kids run" />}
      </View>

      {race.latitude !== null && race.longitude !== null && (
        <Pressable onPress={() => openInMaps(race)} style={styles.mapWrap}>
          <MapView
            style={styles.map}
            initialRegion={{
              latitude: race.latitude,
              longitude: race.longitude,
              latitudeDelta: 0.05,
              longitudeDelta: 0.05,
            }}
            scrollEnabled={false}
            zoomEnabled={false}
            pitchEnabled={false}
            rotateEnabled={false}
            pointerEvents="none">
            <Marker
              coordinate={{ latitude: race.latitude, longitude: race.longitude }}
              title={race.name}
            />
          </MapView>
        </Pressable>
      )}

      <View style={styles.buttons}>
        <Pressable
          onPress={() => WebBrowser.openBrowserAsync(race.official_website_url)}
          style={[styles.button, { backgroundColor: colors.accent }]}>
          <Text style={styles.buttonLabel}>Register</Text>
        </Pressable>
        <Pressable
          onPress={() => openInMaps(race)}
          style={[
            styles.button,
            styles.buttonSecondary,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}>
          <Text style={[styles.buttonLabelSecondary, { color: colors.text }]}>
            Open in Maps
          </Text>
        </Pressable>
        <Pressable
          onPress={() => addToCalendar(race)}
          style={[
            styles.button,
            styles.buttonSecondary,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}>
          <Text style={[styles.buttonLabelSecondary, { color: colors.text }]}>
            Add to Calendar
          </Text>
        </Pressable>
      </View>

      {!!race.description && (
        <Text style={[styles.description, { color: colors.text2 }]}>
          {race.description}
        </Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loading: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  name: {
    fontSize: 26,
    fontWeight: '800',
  },
  date: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 6,
  },
  where: {
    fontSize: 14,
    marginTop: 4,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 12,
  },
  mapWrap: {
    borderRadius: 14,
    marginTop: 16,
    overflow: 'hidden',
  },
  map: {
    height: 180,
  },
  buttons: {
    gap: 10,
    marginTop: 20,
  },
  button: {
    alignItems: 'center',
    borderRadius: 12,
    paddingVertical: 13,
  },
  buttonSecondary: {
    borderWidth: 1,
  },
  buttonLabel: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  buttonLabelSecondary: {
    fontSize: 16,
    fontWeight: '600',
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    marginTop: 20,
  },
});
