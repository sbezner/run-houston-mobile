import { StyleSheet, Text, useColorScheme, View } from 'react-native';

import { SurfaceColors } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function DistanceBadge({ label }: { label: string }) {
  const colors = useTheme();
  return (
    <View style={[styles.badge, { backgroundColor: colors.accentSoft }]}>
      <Text style={[styles.label, { color: colors.accentSoftText }]}>{label}</Text>
    </View>
  );
}

export function SurfaceBadge({ surface }: { surface: string }) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const palette = SurfaceColors[scheme];
  const { fg, bg } = palette[surface] ?? palette.other;
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.label, { color: fg }]}>{surface}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
  },
});
