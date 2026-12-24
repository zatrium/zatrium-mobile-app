import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, font, radius, spacing } from '../theme';

// A dropdown with search that opens inline (no popup)
// options: [{ key, label, sub? }]
export default function SelectField({ label, value, placeholder = 'Select', options, onSelect, disabled, emptyText = 'Nothing found' }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const selected = options.find((o) => o.key === value);

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    const list = t ? options.filter((o) => `${o.label} ${o.sub || ''}`.toLowerCase().includes(t)) : options;
    return list.slice(0, 40);
  }, [options, q]);

  return (
    <View style={{ marginBottom: spacing.md }}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <Pressable
        disabled={disabled}
        onPress={() => {
          setOpen((o) => !o);
          setQ('');
        }}
        style={[styles.field, disabled && { opacity: 0.5 }]}
      >
        <Text style={[font.body, { flex: 1 }, !selected && { color: colors.muted }]} numberOfLines={1}>
          {selected ? selected.label : placeholder}
        </Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={colors.muted} />
      </Pressable>
      {open ? (
        <View style={styles.list}>
          <TextInput value={q} onChangeText={setQ} placeholder="Search" placeholderTextColor={colors.muted} style={styles.search} autoCorrect={false} />
          {shown.length === 0 ? <Text style={[font.small, { padding: spacing.md }]}>{emptyText}</Text> : null}
          {shown.map((o) => (
            <Pressable
              key={o.key}
              onPress={() => {
                onSelect(o.key, o);
                setOpen(false);
              }}
              style={[styles.row, o.key === value && { backgroundColor: colors.primaryLight }]}
            >
              <Text style={[font.body, { fontWeight: o.key === value ? '700' : '500' }]}>{o.label}</Text>
              {o.sub ? <Text style={font.small}>{o.sub}</Text> : null}
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 6 },
  field: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: spacing.md, minHeight: 48 },
  list: { marginTop: 6, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, overflow: 'hidden' },
  search: { borderBottomWidth: 1, borderBottomColor: colors.border, paddingHorizontal: spacing.md, paddingVertical: 10, color: colors.text },
  row: { paddingHorizontal: spacing.md, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
});
