import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, Chip, Header, Input, Screen, SectionTitle } from '../../components';
import StickyFooter from '../../components/StickyFooter';
import { hirer } from '../../api/services';
import { errorMessage } from '../../api/client';
import { CITIES, ROLES } from '../../config';
import { nextDays } from '../../utils/format';
import { colors, font, radius, spacing } from '../../theme';
import { showAlert } from '../../components/AppAlert';

export default function NewRequirementScreen({ navigation, route }) {
  const days = useMemo(() => nextDays(21), []);
  const preRole = route.params?.role;

  const [eventName, setEventName] = useState('');
  const [venue, setVenue] = useState('');
  const [city, setCity] = useState(CITIES[0]);
  const [date, setDate] = useState(null);
  const [roles, setRoles] = useState(preRole ? { [preRole]: 1 } : {}); // { roleName: count }
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const toggleRole = (r) =>
    setRoles((prev) => {
      const next = { ...prev };
      if (next[r]) delete next[r];
      else next[r] = 1;
      return next;
    });

  const changeCount = (r, delta) =>
    setRoles((prev) => ({ ...prev, [r]: Math.min(50, Math.max(1, (prev[r] || 1) + delta)) }));

  const totalStaff = Object.values(roles).reduce((a, b) => a + b, 0);

  const submit = async () => {
    const e = {};
    if (eventName.trim().length < 3) e.eventName = 'Enter the event name';
    if (venue.trim().length < 3) e.venue = 'Enter the venue';
    if (!date) e.date = 'Pick a date';
    if (totalStaff === 0) e.roles = 'Pick at least one role';
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    try {
      const requirement = await hirer.createRequirement({
        event_name: eventName.trim(),
        venue: venue.trim(),
        city,
        date,
        roles: Object.entries(roles).map(([role, count]) => ({ role, count })),
        notes: notes.trim(),
      });
      navigation.navigate('StaffPick', { requirement });
    } catch (err) {
      showAlert('Could not save requirement', errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen
      footer={
        <StickyFooter>
          <Button title={`View staff${totalStaff ? ` (${totalStaff})` : ''}`} icon="arrow-forward" onPress={submit} loading={loading} />
        </StickyFooter>
      }
    >
      <Header title="New requirement" subtitle="Fill in the event details" onBack={() => navigation.goBack()} />

      <Input label="Event name" value={eventName} onChangeText={setEventName} placeholder="Food & Beverage Expo" error={errors.eventName} />
      <Input label="Venue" value={venue} onChangeText={setVenue} placeholder="Hall 3, Pragati Maidan" error={errors.venue} />

      <Text style={styles.label}>City</Text>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: spacing.lg }}>
        {CITIES.map((c) => (
          <Chip key={c} label={c} icon="location" selected={city === c} onPress={() => setCity(c)} />
        ))}
      </View>

      <Text style={styles.label}>Date</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 4 }}>
        {days.map((d) => {
          const sel = date === d.iso;
          return (
            <Pressable key={d.iso} onPress={() => setDate(d.iso)} style={[styles.dateTile, sel && styles.dateTileSel]}>
              <Text style={[styles.dateDay, sel && { color: '#DCE3FF' }]}>{d.day}</Text>
              <Text style={[styles.dateNum, sel && { color: '#fff' }]}>{d.date}</Text>
              <Text style={[styles.dateDay, sel && { color: '#DCE3FF' }]}>{d.month}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
      {errors.date ? <Text style={styles.err}>{errors.date}</Text> : null}

      <SectionTitle>Roles and number of staff</SectionTitle>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {ROLES.map((r) => (
          <Chip key={r} label={r} selected={!!roles[r]} onPress={() => toggleRole(r)} />
        ))}
      </View>
      {errors.roles ? <Text style={styles.err}>{errors.roles}</Text> : null}

      {Object.keys(roles).length > 0 ? (
        <Card style={{ marginTop: spacing.lg }}>
          {Object.entries(roles).map(([r, count], i) => (
            <View key={r} style={[styles.countRow, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
              <Text style={[font.body, { flex: 1, fontWeight: '600' }]}>{r}</Text>
              <Pressable style={styles.stepBtn} onPress={() => changeCount(r, -1)}>
                <Ionicons name="remove" size={18} color={colors.primary} />
              </Pressable>
              <Text style={styles.countText}>{count}</Text>
              <Pressable style={styles.stepBtn} onPress={() => changeCount(r, 1)}>
                <Ionicons name="add" size={18} color={colors.primary} />
              </Pressable>
            </View>
          ))}
        </Card>
      ) : null}

      <View style={{ height: spacing.lg }} />
      <Input label="Anything else? (optional)" value={notes} onChangeText={setNotes} multiline placeholder="Dress code, timing, language…" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 8 },
  err: { color: colors.danger, fontSize: 12, marginTop: 6 },
  dateTile: {
    width: 62,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  dateTileSel: { backgroundColor: colors.primary, borderColor: colors.primary },
  dateDay: { fontSize: 11, color: colors.muted, fontWeight: '600' },
  dateNum: { fontSize: 20, fontWeight: '800', color: colors.text, marginVertical: 2 },
  countRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, gap: 10 },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: { width: 24, textAlign: 'center', fontSize: 16, fontWeight: '800', color: colors.text },
});
