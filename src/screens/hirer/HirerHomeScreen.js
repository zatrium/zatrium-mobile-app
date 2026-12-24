import React, { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, EmptyState, ErrorState, Header, InfoRow, Loading, Screen, SectionTitle } from '../../components';
import BookingCard from '../../components/BookingCard';
import { useAuth } from '../../context/AuthContext';
import { hirer } from '../../api/services';
import { formatRange } from '../../utils/format';
import { colors, font, radius, spacing } from '../../theme';

const PAID = ['awaiting_talent_confirmation', 'confirmed', 'action_required'];

export default function HirerHomeScreen({ navigation }) {
  const { user } = useAuth();
  const [state, setState] = useState({ loading: true, error: false, bookings: [], teams: [], unread: 0 });
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (isRefresh) => {
    if (isRefresh) setRefreshing(true);
    try {
      const [b, teams, unread] = await Promise.all([hirer.getBookings({ pageSize: 50 }), hirer.getTeams().catch(() => []), hirer.getUnreadCount()]);
      setState({ loading: false, error: false, bookings: b.results, teams, unread });
    } catch (e) {
      setState((s) => ({ ...s, loading: false, error: true }));
    } finally {
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load(false);
    }, [load])
  );

  const { loading, error, bookings, teams, unread } = state;
  const count = (list) => bookings.filter((b) => list.includes(b.status)).length;
  const today = new Date().toISOString().slice(0, 10);
  const next = bookings
    .filter((b) => b.status === 'confirmed' && b.event.end_date >= today)
    .sort((a, b) => (a.event.start_date < b.event.start_date ? -1 : 1))[0];
  const firstName = (user.name || '').split(' ')[0] || 'there';

  return (
    <Screen refreshing={refreshing} onRefresh={() => load(true)}>
      <Header
        title={`Hello, ${firstName}`}
        subtitle="Find and book staff for your events"
        right={
          <Pressable onPress={() => navigation.navigate('Notifications')} hitSlop={10} style={{ padding: 6 }}>
            <Ionicons name="notifications-outline" size={24} color={colors.text} />
            {unread > 0 ? <View style={{ position: 'absolute', top: 4, right: 4, width: 10, height: 10, borderRadius: 5, backgroundColor: '#F43E6A' }} /> : null}
          </Pressable>
        }
      />

      <View style={{ backgroundColor: colors.primary, borderRadius: radius.lg, padding: spacing.lg }}>
        <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>Need staff for an event?</Text>
        <Text style={{ color: '#DCE3FF', marginTop: 4, marginBottom: spacing.md }}>Pick the event and role, choose the days, and pay online.</Text>
        <Button title="Find staff" icon="search" variant="ghost" onPress={() => navigation.navigate('Search')} />
      </View>

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorState onRetry={() => load(false)} />
      ) : (
        <>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: spacing.lg }}>
            {[
              ['Payment due', count(['held'])],
              ['Waiting for staff', count(['awaiting_talent_confirmation'])],
              ['Confirmed', count(['confirmed'])],
            ].map(([label, n]) => (
              <View key={label} style={{ flex: 1, backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: spacing.md }}>
                <Text style={{ fontSize: 22, fontWeight: '800', color: colors.text }}>{n}</Text>
                <Text style={font.small}>{label}</Text>
              </View>
            ))}
          </View>

          {teams.length > 0 ? (
            <>
              <SectionTitle>Teams in progress</SectionTitle>
              {teams.map((t) => (
                <Card key={t.event.id} onPress={() => navigation.navigate('Team', { eventId: t.event.id })}>
                  <Text style={font.h3}>{t.event.name}</Text>
                  <Text style={[font.small, { marginTop: 2 }]}>
                    {t.count} staff selected{t.incomplete ? ` · ${t.incomplete} need dates` : ''}
                  </Text>
                  <Text style={{ color: colors.primary, fontWeight: '700', marginTop: 8 }}>Review and book</Text>
                </Card>
              ))}
            </>
          ) : null}

          {next ? (
            <>
              <SectionTitle>Next event</SectionTitle>
              <Card onPress={() => navigation.navigate('BookingDetail', { ref: next.ref })}>
                <Text style={font.h3}>{next.event.name}</Text>
                <InfoRow icon="calendar-outline" text={formatRange(next.event.start_date, next.event.days)} />
                <InfoRow icon="location-outline" text={next.event.location} />
              </Card>
            </>
          ) : null}

          <SectionTitle right={bookings.length > 4 ? <Text onPress={() => navigation.navigate('Bookings')} style={{ color: colors.primary, fontWeight: '700' }}>View all</Text> : null}>
            Recent bookings
          </SectionTitle>
          {bookings.length === 0 ? (
            <EmptyState icon="calendar-outline" title="No bookings yet" text="Find staff for one of the events to get started." action={<Button title="Find staff" onPress={() => navigation.navigate('Search')} />} />
          ) : (
            bookings.slice(0, 4).map((b) => <BookingCard key={b.ref} booking={b} onPress={() => navigation.navigate('BookingDetail', { ref: b.ref })} />)
          )}
        </>
      )}
    </Screen>
  );
}
