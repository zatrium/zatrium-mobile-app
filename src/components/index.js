import React from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, font, radius, shadow, spacing } from '../theme';
import { initials } from '../utils/format';

// Screen: safe area + optional scroll + pull-to-refresh
export function Screen({ children, scroll = true, refreshing, onRefresh, edges = ['top'], style, footer }) {
  return (
    <SafeAreaView style={[styles.screen, style]} edges={edges}>
      {/* Keeps the focused field above the keyboard (inputs, social links, etc.) */}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        {scroll ? (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            refreshControl={
              onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={colors.primary} /> : undefined
            }
          >
            {children}
          </ScrollView>
        ) : (
          <View style={styles.scrollContent}>{children}</View>
        )}
        {footer}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// Header (title + optional back)
export function Header({ title, subtitle, onBack, right }) {
  return (
    <View style={styles.header}>
      {onBack ? (
        <Pressable onPress={onBack} hitSlop={12} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
      ) : null}
      <View style={{ flex: 1 }}>
        <Text style={font.h1} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? <Text style={[font.small, { marginTop: 2 }]}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

// Button
export function Button({ title, onPress, variant = 'primary', loading, disabled, icon, style, color }) {
  const isPrimary = variant === 'primary';
  const isOutline = variant === 'outline';
  const off = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      style={({ pressed }) => [
        styles.btn,
        isPrimary && { backgroundColor: colors.primary },
        isOutline && { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.primary },
        variant === 'ghost' && { backgroundColor: colors.primaryLight },
        variant === 'danger' && { backgroundColor: colors.dangerBg },
        off && { opacity: 0.5 },
        pressed && { opacity: 0.85 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={isPrimary ? '#fff' : colors.primary} />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          {icon ? (
            <Ionicons
              name={icon}
              size={18}
              color={color || (isPrimary ? '#fff' : variant === 'danger' ? colors.danger : colors.primary)}
            />
          ) : null}
          <Text
            style={[
              styles.btnText,
              { color: color || (isPrimary ? '#fff' : variant === 'danger' ? colors.danger : colors.primary) },
            ]}
          >
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

// Input
// disabled: greyed-out, not editable (used while a form is locked)
export function Input({ label, error, style, disabled, ...props }) {
  return (
    <View style={{ marginBottom: spacing.md }}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        placeholderTextColor="#94A3B8"
        {...props}
        editable={!disabled}
        style={[
          styles.input,
          error && { borderColor: colors.danger },
          props.multiline && { height: 90, textAlignVertical: 'top' },
          disabled && { backgroundColor: '#F1F5F9', color: '#64748B' },
          style,
        ]}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

// Card
export function Card({ children, onPress, style }) {
  if (!onPress) return <View style={[styles.card, style]}>{children}</View>;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }, style]}>
      {children}
    </Pressable>
  );
}

// Chip (selectable)
// `navy` = profile-setup look (navy text, navy fill when selected).
export function Chip({ label, selected, onPress, icon, navy }) {
  const fill = navy ? colors.navy : colors.primary;
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        navy && { borderColor: '#D5E0EE', paddingVertical: 8 },
        selected && { backgroundColor: fill, borderColor: fill },
      ]}
    >
      {icon ? <Ionicons name={icon} size={14} color={selected ? '#fff' : colors.muted} style={{ marginRight: 4 }} /> : null}
      <Text style={[styles.chipText, navy && { color: colors.navy, fontSize: 12.5 }, selected && { color: '#fff' }]}>{label}</Text>
    </Pressable>
  );
}

// Status badge
const STATUS = {
  waiting: { label: 'Waiting for staff', bg: colors.warnBg, fg: colors.warn },
  payment_due: { label: 'Payment due', bg: colors.primaryLight, fg: colors.primary },
  held: { label: 'Payment due', bg: colors.primaryLight, fg: colors.primary },
  awaiting_talent_confirmation: { label: 'Waiting for staff', bg: colors.warnBg, fg: colors.warn },
  action_required: { label: 'Action needed', bg: colors.dangerBg, fg: colors.danger },
  expired: { label: 'Expired', bg: colors.border, fg: colors.muted },
  offered: { label: 'Waiting for staff', bg: colors.warnBg, fg: colors.warn },
  accepted: { label: 'Accepted', bg: colors.successBg, fg: colors.success },
  rejected: { label: 'Declined', bg: colors.dangerBg, fg: colors.danger },
  withdrawn: { label: 'Withdrawn', bg: colors.border, fg: colors.muted },
  confirmed: { label: 'Confirmed', bg: colors.successBg, fg: colors.success },
  paid: { label: 'Paid', bg: colors.successBg, fg: colors.success },
  completed: { label: 'Completed', bg: colors.primaryLight, fg: colors.primary },
  checked_in: { label: 'Checked in', bg: colors.successBg, fg: colors.success },
  checked_out: { label: 'Checked out', bg: colors.primaryLight, fg: colors.primary },
  pending: { label: 'Pending', bg: colors.warnBg, fg: colors.warn },
  unpaid: { label: 'Payment due', bg: colors.warnBg, fg: colors.warn },
  upcoming: { label: 'Upcoming', bg: colors.warnBg, fg: colors.warn },
  open: { label: 'Open', bg: colors.primaryLight, fg: colors.primary },
  cancelled: { label: 'Cancelled', bg: colors.dangerBg, fg: colors.danger },
};
export function StatusBadge({ status }) {
  const pretty = String(status || '').replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
  const s = STATUS[status] || { label: pretty, bg: colors.border, fg: colors.muted };
  return (
    <View style={[styles.badge, { backgroundColor: s.bg }]}>
      <Text style={[styles.badgeText, { color: s.fg }]}>{s.label}</Text>
    </View>
  );
}

// Avatar
export function Avatar({ name, size = 44 }) {
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={{ color: colors.primary, fontWeight: '800', fontSize: size * 0.36 }}>{initials(name)}</Text>
    </View>
  );
}

// Verified tick
export function VerifiedTag() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
      <Ionicons name="shield-checkmark" size={13} color={colors.success} />
      <Text style={{ fontSize: 11, fontWeight: '700', color: colors.success }}>Verified</Text>
    </View>
  );
}

// Row (icon + text)
export function InfoRow({ icon, text }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
      <Ionicons name={icon} size={14} color={colors.muted} />
      <Text style={[font.small, { flex: 1 }]} numberOfLines={1}>
        {text}
      </Text>
    </View>
  );
}

// Loading / Empty / Error
export function Loading() {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

export function EmptyState({ icon = 'calendar-outline', title, text, action }) {
  return (
    <View style={styles.center}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={30} color={colors.primary} />
      </View>
      <Text style={[font.h3, { marginTop: spacing.md, textAlign: 'center' }]}>{title}</Text>
      {text ? <Text style={[font.small, { marginTop: 4, textAlign: 'center' }]}>{text}</Text> : null}
      {action ? <View style={{ marginTop: spacing.lg }}>{action}</View> : null}
    </View>
  );
}

export function ErrorState({ onRetry }) {
  return (
    <EmptyState
      icon="cloud-offline-outline"
      title="Couldn't load data"
      text="Check your internet connection and try again."
      action={<Button title="Retry" variant="ghost" onPress={onRetry} />}
    />
  );
}

export function SectionTitle({ children, right }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.xl, marginBottom: spacing.md }}>
      <Text style={font.h2}>{children}</Text>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  scrollContent: { padding: spacing.lg, paddingBottom: 40, flexGrow: 1 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.lg, gap: spacing.sm },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  btn: {
    height: 50,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  btnText: { fontSize: 15, fontWeight: '700' },
  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 6 },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    fontSize: 15,
    color: colors.text,
    backgroundColor: colors.card,
  },
  error: { color: colors.danger, fontSize: 12, marginTop: 4 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadow,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  chipText: { fontSize: 13, fontWeight: '600', color: colors.text },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, alignSelf: 'flex-start' },
  badgeText: { fontSize: 11, fontWeight: '700' },
  avatar: { backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, minHeight: 280 },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
