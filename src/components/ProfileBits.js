import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, font, radius, spacing } from '../theme';

const PILLS = {
  done: { label: 'Done', bg: colors.navy, fg: '#fff', border: colors.navy },
  todo: { label: 'Not started', bg: '#fff', fg: colors.muted, border: colors.border },
  optional: { label: 'Optional', bg: '#fff', fg: colors.muted, border: colors.border },
  recommended: { label: 'Recommended for more bookings', bg: colors.navyLight, fg: colors.navy, border: colors.navyLight },
  review: { label: 'In review', bg: colors.warnBg, fg: colors.warn, border: colors.warnBg },
  progress: { label: 'In progress', bg: '#fff', fg: colors.navy, border: '#D5E0EE' },
};

export function Pill({ status }) {
  const p = PILLS[status] || PILLS.todo;
  return (
    <View style={[styles.pill, { backgroundColor: p.bg, borderColor: p.border }]}>
      <Text style={[styles.pillText, { color: p.fg }]}>{p.label}</Text>
    </View>
  );
}

export function ProgressBar({ value }) {
  return (
    <View style={styles.track}>
      <View style={[styles.fill, { width: `${Math.min(100, Math.max(value, 3))}%` }]} />
    </View>
  );
}

// Section box: title + subtitle + cards inside
export function Group({ title, subtitle, children }) {
  return (
    <View style={styles.group}>
      <Text style={styles.groupTitle}>{title}</Text>
      {subtitle ? <Text style={[font.small, { marginTop: 2 }]}>{subtitle}</Text> : null}
      <View style={styles.groupDivider} />
      <View style={{ gap: spacing.md }}>{children}</View>
    </View>
  );
}

// A tappable card inside a Group (title, short text, status pill, arrow)
export function ActionCard({ title, text, status, onPress, highlight }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.action,
        status === 'done' && { backgroundColor: '#F4F9FF', borderColor: colors.navyLight },
        highlight && { borderColor: colors.navy, borderWidth: 1.5 },
        pressed && { opacity: 0.85 },
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={styles.actionTitle}>{title}</Text>
        <Ionicons name="arrow-forward" size={18} color={colors.navy} />
      </View>
      {text ? <Text style={[font.small, { marginTop: 4 }]}>{text}</Text> : null}
      <View style={{ marginTop: spacing.sm, alignSelf: 'flex-start' }}>
        <Pill status={status} />
      </View>
    </Pressable>
  );
}

// White rounded card used on the edit screens (title + helper text + content)
export function FormCard({ title, text, children, style }) {
  return (
    <View style={[formStyles.card, style]}>
      {title ? <Text style={formStyles.title}>{title}</Text> : null}
      {text ? <Text style={[font.small, { marginTop: 4, lineHeight: 18 }]}>{text}</Text> : null}
      {title || text ? <View style={{ height: spacing.md }} /> : null}
      {children}
    </View>
  );
}

// Small bold field label (e.g. "Search roles", "Level")
export function FieldLabel({ children }) {
  return <Text style={formStyles.label}>{children}</Text>;
}

// Checkbox with a sentence next to it, in its own bordered row (e.g. the payout / video consents)
export function CheckRow({ checked, onToggle, disabled, children }) {
  return (
    <Pressable onPress={onToggle} disabled={disabled} style={[formStyles.checkRow, disabled && { opacity: 0.6 }]}>
      <View style={[formStyles.box, checked && { backgroundColor: colors.navy, borderColor: colors.navy }]}>
        {checked ? <Ionicons name="checkmark" size={14} color="#fff" /> : null}
      </View>
      <Text style={formStyles.checkText}>{children}</Text>
    </Pressable>
  );
}

// Info box: tone "info" (light blue) or "warn" (amber)
export function Notice({ tone = 'info', children }) {
  const t =
    tone === 'warn'
      ? { bg: '#FFF8E6', border: '#F3DFA8', fg: '#7A5200' }
      : { bg: '#F4F9FF', border: '#D5E3F5', fg: colors.navy };
  return (
    <View style={[formStyles.notice, { backgroundColor: t.bg, borderColor: t.border }]}>
      <Text style={{ color: t.fg, fontSize: 13, lineHeight: 19 }}>{children}</Text>
    </View>
  );
}

const formStyles = StyleSheet.create({
  checkRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#D5E0EE',
    backgroundColor: colors.card,
  },
  box: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#B7C6D9',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  checkText: { flex: 1, fontSize: 13, color: colors.navy, lineHeight: 19 },
  notice: { borderWidth: 1, borderRadius: radius.md, padding: spacing.md },
  card: {
    backgroundColor: colors.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#DCE6F2',
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  title: { fontSize: 15, fontWeight: '800', color: colors.navy },
  label: { fontSize: 13, fontWeight: '700', color: colors.navy, marginBottom: 8 },
});

const styles = StyleSheet.create({
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, borderWidth: 1 },
  pillText: { fontSize: 11, fontWeight: '700' },
  track: { height: 8, borderRadius: 4, backgroundColor: '#E8F1FB', overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4, backgroundColor: colors.navy },
  group: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  groupTitle: { fontSize: 16, fontWeight: '800', color: colors.navy },
  groupDivider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.md },
  action: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    backgroundColor: colors.card,
  },
  actionTitle: { fontSize: 15, fontWeight: '700', color: colors.navy, flex: 1 },
});
