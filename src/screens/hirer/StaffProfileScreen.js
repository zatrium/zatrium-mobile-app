import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar, Button, Card, Chip, ErrorState, Header, Loading, Screen, SectionTitle, VerifiedTag } from '../../components';
import AuthImage from '../../components/AuthImage';
import StickyFooter from '../../components/StickyFooter';
import { hirer } from '../../api/services';
import { eventDates } from '../../api/hirerApi';
import { errorMessage } from '../../api/client';
import { showAlert } from '../../components/AppAlert';
import useAsync from '../../utils/useAsync';
import { formatDate, formatRange } from '../../utils/format';
import { colors, font, spacing } from '../../theme';

const TIMES = [
  { key: 'full', label: 'Full day · 9 AM – 6 PM', start: '09:00', end: '18:00' },
  { key: 'morning', label: 'Morning · 9 AM – 1 PM', start: '09:00', end: '13:00' },
  { key: 'evening', label: 'Evening · 2 PM – 10 PM', start: '14:00', end: '22:00' },
];

// Staff profile for the hirer: details, then choose the event, role, days and time and add to the team
export default function StaffProfileScreen({ navigation, route }) {
  const { slug } = route.params;
  const [eventId, setEventId] = useState(route.params.eventId || null);
  const [roleCode, setRoleCode] = useState(route.params.roleCode || null);
  const [dates, setDates] = useState([]);
  const [timeKey, setTimeKey] = useState('full');
  const [saving, setSaving] = useState(false);

  const { data, loading, error, reload } = useAsync(async () => {
    const [staff, events] = await Promise.all([hirer.getStaffProfile(slug), hirer.getEvents()]);
    const today = new Date().toISOString().slice(0, 10);
    return { staff, events: events.filter((e) => !e.end_date || e.end_date >= today) };
  }, [slug]);

  const staff = data?.staff;
  const events = data?.events || [];
  const event = events.find((e) => e.id === eventId) || null;
  const role = roleCode || staff?.roles?.[0]?.code || null;
  const days = event ? eventDates(event) : [];
  const time = TIMES.find((t) => t.key === timeKey);

  const toggleDay = (d) => setDates((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort()));

  const add = async () => {
    setSaving(true);
    const slots = dates.map((d) => ({ date: d, start_time: time.start, end_time: time.end }));
    try {
      let team = await hirer.getTeam(eventId);
      try {
        await hirer.addToTeam({ eventId, slug, roleCode: role, slots, revision: team?.revision });
      } catch (err) {
        if (err?.response?.status !== 409) throw err;
        // the team changed in the meantime: fetch the latest revision and try once more
        team = await hirer.getTeam(eventId);
        await hirer.addToTeam({ eventId, slug, roleCode: role, slots, revision: team?.revision });
      }
      navigation.navigate('Team', { eventId });
    } catch (err) {
      showAlert('Could not add to the team', errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      footer={
        staff ? (
          <StickyFooter>
            <Button title={dates.length ? `Add to team · ${dates.length} ${dates.length === 1 ? 'day' : 'days'}` : 'Add to team'} icon="people" disabled={!eventId || !role || dates.length === 0} loading={saving} onPress={add} />
          </StickyFooter>
        ) : null
      }
    >
      <Header title="Staff profile" onBack={() => navigation.goBack()} />

      {loading ? (
        <Loading />
      ) : error || !staff ? (
        <ErrorState onRetry={reload} />
      ) : (
        <>
          <Card>
            <View style={{ alignItems: 'center' }}>
              {staff.photo ? (
                <View style={styles.photo}>
                  <AuthImage uri={staff.photo} style={{ width: 96, height: 96 }} placeholder={<Avatar name={staff.name} size={96} />} />
                </View>
              ) : (
                <Avatar name={staff.name} size={96} />
              )}
              <Text style={[font.h2, { marginTop: spacing.md }]}>{staff.name}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 6 }}>
                {staff.verified ? <VerifiedTag /> : null}
                {staff.rating ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                    <Ionicons name="star" size={13} color="#F59E0B" />
                    <Text style={font.small}>
                      {staff.rating}
                      {staff.total_jobs ? ` · ${staff.total_jobs} jobs` : ''}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>
          </Card>

          {staff.bio ? (
            <>
              <SectionTitle>About</SectionTitle>
              <Card>
                <Text style={font.body}>{staff.bio}</Text>
              </Card>
            </>
          ) : null}

          <SectionTitle>Details</SectionTitle>
          <Card>
            <Row icon="briefcase-outline" label="Roles" value={staff.roles.map((r) => r.name).join(', ') || '-'} />
            <Row icon="location-outline" label="Works in" value={staff.locations.join(', ') || '-'} />
            <Row icon="language-outline" label="Languages" value={staff.languages.map((l) => l.name).join(', ') || '-'} last />
          </Card>

          <SectionTitle>Book for an event</SectionTitle>
          {events.length === 0 ? (
            <Card>
              <Text style={font.small}>There are no upcoming events. Request an event first.</Text>
              <Button title="Request an event" variant="outline" style={{ marginTop: spacing.md }} onPress={() => navigation.navigate('AddEvent')} />
            </Card>
          ) : (
            <>
              <Text style={styles.label}>Event</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 4 }}>
                {events.map((e) => (
                  <Chip
                    key={e.id}
                    label={e.name}
                    selected={eventId === e.id}
                    onPress={() => {
                      setEventId(e.id);
                      setDates([]);
                    }}
                  />
                ))}
              </ScrollView>
              {event ? (
                <Text style={[font.small, { marginTop: 6 }]}>
                  {formatRange(event.start_date, event.days)} · {event.location}
                </Text>
              ) : null}

              <Text style={[styles.label, { marginTop: spacing.lg }]}>Role</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {staff.roles.map((r) => (
                  <Chip key={r.code} label={r.name} selected={role === r.code} onPress={() => setRoleCode(r.code)} />
                ))}
              </View>

              {event ? (
                <>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.lg, marginBottom: 8 }}>
                    <Text style={[styles.label, { marginBottom: 0 }]}>Days</Text>
                    <Text style={{ color: colors.primary, fontWeight: '700' }} onPress={() => setDates(dates.length === days.length ? [] : days)}>
                      {dates.length === days.length ? 'Clear' : 'Select all'}
                    </Text>
                  </View>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {days.map((d) => (
                      <Chip key={d} label={formatDate(d)} selected={dates.includes(d)} onPress={() => toggleDay(d)} />
                    ))}
                  </View>

                  <Text style={[styles.label, { marginTop: spacing.lg }]}>Time</Text>
                  <View style={{ gap: 8 }}>
                    {TIMES.map((t) => (
                      <Chip key={t.key} label={t.label} selected={timeKey === t.key} onPress={() => setTimeKey(t.key)} />
                    ))}
                  </View>
                </>
              ) : null}
            </>
          )}
          <View style={{ height: spacing.lg }} />
        </>
      )}
    </Screen>
  );
}

function Row({ icon, label, value, last }) {
  return (
    <View style={[styles.row, !last && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
      <Ionicons name={icon} size={18} color={colors.muted} />
      <Text style={[font.small, { width: 84 }]}>{label}</Text>
      <Text style={[font.body, { flex: 1, fontWeight: '600' }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  photo: { width: 96, height: 96, borderRadius: 48, overflow: 'hidden', backgroundColor: colors.primaryLight },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 },
  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 8 },
});
