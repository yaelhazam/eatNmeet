import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Field } from './UI';
import useCities from './useCities';
import { colors, radius, shadow } from '../theme';

/** Text input with city autocomplete. Free text is allowed; picking a suggestion fills it in. */
export default function CityField({
  value,
  onChange,
  label = 'City',
}: {
  value: string;
  onChange: (city: string) => void;
  label?: string;
}) {
  const cities = useCities();
  const [focused, setFocused] = useState(false);

  const suggestions = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!focused || q.length < 1) return [];
    const list = cities.filter((c) => c.toLowerCase().startsWith(q));
    // Hide the list once the text exactly matches the only suggestion.
    if (list.length === 1 && list[0].toLowerCase() === q) return [];
    return list.slice(0, 6);
  }, [value, cities, focused]);

  return (
    <View style={{ zIndex: 10 }}>
      <Field
        label={label}
        placeholder="Start typing a city…"
        value={value}
        onChangeText={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setTimeout(() => setFocused(false), 150)}
        autoCorrect={false}
        style={suggestions.length ? { marginBottom: 6 } : undefined}
      />
      {suggestions.length > 0 && (
        <View style={styles.list}>
          {suggestions.map((city) => (
            <TouchableOpacity
              key={city}
              style={styles.item}
              onPress={() => {
                onChange(city);
                setFocused(false);
              }}
            >
              <Text style={styles.itemText}>{city}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: colors.line,
    ...shadow,
  },
  item: { paddingVertical: 12, paddingHorizontal: 18, borderBottomWidth: 1, borderBottomColor: colors.line },
  itemText: { fontSize: 16, color: colors.ink },
});
