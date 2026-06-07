import { StyleSheet, Text, View } from 'react-native';

import { SurfaceColors } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function DistanceBadge({ label }: { label: string }) {
  const colors = useTheme();
  return (
    <View style={[styles.badge, { backgroundColor: colors.accentSoft }]}>
      <Text style={[styles.label, { color: colors.accent }]}>{label}</Text>
    </View>
  );
}

export function SurfaceBadge({ surface }: { surface: string }) {
  const { fg, bg } = SurfaceColors[surface] ?? SurfaceColors.other;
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
