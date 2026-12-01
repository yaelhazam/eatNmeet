import React from 'react';
import {
  ActivityIndicator,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { background, colors, radius, shadow, spacing } from '../theme';

/** Pastel gradient page with safe-area handling and optional scrolling/keyboard avoidance. */
export function Screen({
  children,
  scroll = false,
  edges = ['top'],
  contentStyle,
}: {
  children: React.ReactNode;
  scroll?: boolean;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
  contentStyle?: ViewStyle;
}) {
  return (
    <ImageBackground source={background} style={styles.bg} resizeMode="cover">
      <SafeAreaView style={styles.flex} edges={edges}>
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {scroll ? (
            <ScrollView
              style={styles.flex}
              contentContainerStyle={[styles.scrollContent, contentStyle]}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {children}
            </ScrollView>
          ) : (
            <View style={[styles.flex, contentStyle]}>{children}</View>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ImageBackground>
  );
}

export function Title({ children, sub }: { children: React.ReactNode; sub?: string }) {
  return (
    <View style={{ marginBottom: spacing.md }}>
      <Text style={styles.title}>{children}</Text>
      {sub ? <Text style={styles.subtitle}>{sub}</Text> : null}
    </View>
  );
}

export function BackButton({ onPress }: { onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.back} onPress={onPress} accessibilityLabel="Go back" hitSlop={10}>
      <Ionicons name="chevron-back" size={24} color={colors.ink} />
    </TouchableOpacity>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export const Field = React.forwardRef<TextInput, TextInputProps & { label?: string; style?: ViewStyle }>(
  function Field({ label, style, ...props }, ref) {
    return (
      <View style={[{ marginBottom: spacing.md }, style]}>
        {label ? <Text style={styles.label}>{label}</Text> : null}
        <TextInput
          ref={ref}
          placeholderTextColor={colors.inkSoft}
          {...props}
          style={[styles.input, props.multiline && { height: 90, paddingTop: 14, textAlignVertical: 'top' }]}
        />
      </View>
    );
  }
);

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading,
  disabled,
  style,
  icon,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  const bg = variant === 'primary' ? colors.accent : variant === 'danger' ? colors.white : colors.white;
  const fg = variant === 'primary' ? colors.white : variant === 'danger' ? colors.danger : colors.ink;
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.button,
        { backgroundColor: bg, borderColor: variant === 'primary' ? colors.accent : colors.line },
        variant === 'primary' && shadow,
        (disabled || loading) && { opacity: 0.6 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <View style={styles.row}>
          {icon ? <Ionicons name={icon} size={18} color={fg} style={{ marginRight: 8 }} /> : null}
          <Text style={[styles.buttonText, { color: fg }]}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

export function ToggleRow({
  label,
  value,
  onValueChange,
}: {
  label: string;
  value: boolean;
  onValueChange: (v: boolean) => void;
}) {
  return (
    <View style={[styles.toggleRow, { marginBottom: spacing.md }]}>
      <Text style={styles.toggleLabel}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#D9D2E3', true: colors.teal }}
        thumbColor={value ? colors.tealDark : '#fff'}
      />
    </View>
  );
}

export function Chip({
  label,
  icon,
  active,
  onPress,
}: {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  active?: boolean;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[styles.chip, active && { backgroundColor: colors.ink, borderColor: colors.ink }]}
    >
      {icon ? (
        <Ionicons name={icon} size={15} color={active ? colors.white : colors.ink} style={{ marginRight: 5 }} />
      ) : null}
      <Text style={[styles.chipText, active && { color: colors.white }]} numberOfLines={1}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

export function EmptyState({ emoji, title, text }: { emoji: string; title: string; text?: string }) {
  return (
    <View style={styles.empty}>
      <Text style={{ fontSize: 54 }}>{emoji}</Text>
      <Text style={styles.emptyTitle}>{title}</Text>
      {text ? <Text style={styles.emptyText}>{text}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bg: { flex: 1 },
  scrollContent: { padding: spacing.lg, paddingBottom: 60 },
  title: { fontSize: 32, fontWeight: '800', color: colors.ink, letterSpacing: -0.5 },
  subtitle: { fontSize: 16, color: colors.inkSoft, marginTop: 4 },
  back: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: spacing.lg, ...shadow },
  label: { fontSize: 14, fontWeight: '700', color: colors.ink, marginBottom: 6, marginLeft: 6 },
  input: {
    height: 52,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.line,
    paddingHorizontal: 20,
    fontSize: 16,
    color: colors.ink,
  },
  button: {
    height: 54,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    paddingHorizontal: 22,
  },
  buttonText: { fontSize: 16, fontWeight: '800', letterSpacing: 0.2 },
  row: { flexDirection: 'row', alignItems: 'center' },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.line,
    paddingHorizontal: 20,
    height: 52,
  },
  toggleLabel: { fontSize: 16, color: colors.ink, fontWeight: '600' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.line,
    paddingHorizontal: 14,
    height: 38,
    maxWidth: 170,
  },
  chipText: { fontSize: 14, fontWeight: '700', color: colors.ink },
  empty: { alignItems: 'center', paddingVertical: 60, paddingHorizontal: 30 },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: colors.ink, marginTop: 12, textAlign: 'center' },
  emptyText: { fontSize: 15, color: colors.inkSoft, marginTop: 6, textAlign: 'center' },
});
