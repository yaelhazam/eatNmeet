import React, { useState } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme';

/**
 * Date / time picker that behaves the same on iOS and Android:
 * a tappable pill that opens the native picker (a dialog on Android, an inline spinner on iOS).
 */
export default function DateField({
  label,
  value,
  mode = 'date',
  onChange,
  minimumDate,
  maximumDate,
  placeholder = 'Select',
  display,
}: {
  label?: string;
  value: Date | null | undefined;
  mode?: 'date' | 'time';
  onChange: (d: Date) => void;
  minimumDate?: Date;
  maximumDate?: Date;
  placeholder?: string;
  display?: 'default' | 'spinner';
}) {
  const [show, setShow] = useState(false);
  const isIOS = Platform.OS === 'ios';

  const text = value
    ? mode === 'date'
      ? value.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
      : `${String(value.getHours()).padStart(2, '0')}:${String(value.getMinutes()).padStart(2, '0')}`
    : placeholder;

  return (
    <View style={{ marginBottom: 16 }}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TouchableOpacity style={styles.pill} activeOpacity={0.8} onPress={() => setShow((s) => !s)}>
        <Ionicons
          name={mode === 'date' ? 'calendar-outline' : 'time-outline'}
          size={20}
          color={colors.inkSoft}
          style={{ marginRight: 10 }}
        />
        <Text style={[styles.pillText, !value && { color: colors.inkSoft }]}>{text}</Text>
      </TouchableOpacity>

      {show && (
        <View>
          <DateTimePicker
            value={value ?? maximumDate ?? new Date()}
            mode={mode}
            display={isIOS ? 'spinner' : display ?? 'default'}
            is24Hour
            minimumDate={minimumDate}
            maximumDate={maximumDate}
            onChange={(event: any, date?: Date) => {
              // Android fires once and closes itself; iOS keeps the spinner open until "Done".
              if (!isIOS) setShow(false);
              if (event?.type === 'dismissed') return;
              if (date) onChange(date);
            }}
          />
          {isIOS && (
            <TouchableOpacity style={styles.done} onPress={() => setShow(false)}>
              <Text style={styles.doneText}>Done</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 14, fontWeight: '700', color: colors.ink, marginBottom: 6, marginLeft: 6 },
  pill: {
    height: 52,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.line,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  pillText: { fontSize: 16, color: colors.ink },
  done: { alignSelf: 'center', paddingVertical: 8, paddingHorizontal: 24 },
  doneText: { color: colors.accent, fontWeight: '800', fontSize: 16 },
});
