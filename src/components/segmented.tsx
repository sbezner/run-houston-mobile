import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

export type Segment<T> = { label: string; value: T };

type Props<T> = {
  segments: Segment<T>[];
  value: T;
  onChange: (value: T) => void;
};

// iOS-style segmented control: a fixed, mutually-exclusive single-select
// where every option is visible at once (no scrolling, no cutoff).
export function Segmented<T>({ segments, value, onChange }: Props<T>) {
  const colors = useTheme();
  return (
    <View style={[styles.track, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {segments.map((seg) => {
        const selected = seg.value === value;
        return (
          <Pressable
            key={seg.label}
            onPress={() => onChange(seg.value)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            style={[
              styles.segment,
              selected && { backgroundColor: colors.accent },
            ]}>
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                { color: selected ? '#ffffff' : colors.text2 },
              ]}>
              {seg.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    borderRadius: 11,
    borderWidth: 1,
    flexDirection: 'row',
    overflow: 'hidden',
    padding: 3,
  },
  segment: {
    alignItems: 'center',
    borderRadius: 8,
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
});
