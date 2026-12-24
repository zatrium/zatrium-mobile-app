import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Chip, Header, Input, Screen } from '../../components';
import StickyFooter from '../../components/StickyFooter';
import { hirer } from '../../api/services';
import { errorMessage } from '../../api/client';
import { nextDays } from '../../utils/format';
import { colors, radius, spacing } from '../../theme';
import { showAlert } from '../../components/AppAlert';

const DAY_OPTIONS = [1, 2, 3, 4, 5, 7];
const addDays = (iso, n) => {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d + n);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
};

// Hirers cannot add events themselves: they send a request and Zatrium approves it
export default function RequestEventScreen({ navigation }) {
  const days = useMemo(() => nextDays(60), []);
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [address, setAddress] = useState('');
  const [organizer, setOrganizer] = useState('');
  const [url, setUrl] = useState('');
  const [date, setDate] = useState(null);
  const [count, setCount] = useState(1);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const e = {};
    if (name.trim().length < 3) e.name = 'Enter the event name';
    if (location.trim().length < 2) e.location = 'Enter the city or venue';
    if (!date) e.date = 'Pick the start date';
    if (url.trim() && !/^https?:\/\/\S+$/i.test(url.trim())) e.url = 'Enter a full link starting with https://';
    setErrors(e);
    if (Object.keys(e).length) return;
    setLoading(true);
    try {
      await hirer.requestEvent({
        name: name.trim(),
        location: location.trim(),
        address: address.trim(),
        organizer: organizer.trim(),
        url: url.trim(),
        startDate: date,
        endDate: addDays(date, count - 1),
      });
      showAlert('Request sent', 'We will check the event and add it. You will find it in the event list once it is approved.');
      navigation.goBack();
    } catch (err) {
      showAlert('Could not send the request', errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen footer={<StickyFooter><Button title="Send request" icon="paper-plane-outline" onPress={submit} loading={loading} /></StickyFooter>}>
      <Header title="Request an event" subtitle="Can't find your event? Tell us about it" onBack={() => navigation.goBack()} />
      <Input label="Event name" value={name} onChangeText={setName} placeholder="Food & Beverage Expo" error={errors.name} />
      <Input label="City / venue" value={location} onChangeText={setLocation} placeholder="Mumbai" error={errors.location} />
      <Input label="Address (optional)" value={address} onChangeText={setAddress} placeholder="Hall 3, Pragati Maidan" />
      <Input label="Organizer (optional)" value={organizer} onChangeText={setOrganizer} />
      <Input label="Event website (optional)" value={url} onChangeText={setUrl} placeholder="https://" autoCapitalize="none" keyboardType="url" error={errors.url} />

      <Text style={styles.label}>Start date</Text>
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

      <Text style={[styles.label, { marginTop: spacing.lg }]}>Number of days</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {DAY_OPTIONS.map((n) => (
          <Chip key={n} label={n === 1 ? '1 day' : `${n} days`} selected={count === n} onPress={() => setCount(n)} />
        ))}
      </View>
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
