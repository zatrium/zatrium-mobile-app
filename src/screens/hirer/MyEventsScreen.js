import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Button, Card, EmptyState, ErrorState, Header, InfoRow, Input, Loading, Screen } from '../../components';
import { hirer } from '../../api/services';
import useAsync from '../../utils/useAsync';
import { formatRange } from '../../utils/format';
import { font, spacing } from '../../theme';

// The event catalog. Hirers pick one of these when they look for staff.
export default function MyEventsScreen({ navigation }) {
  const [q, setQ] = useState('');
  const { data, loading, error, reload, refreshing, refresh } = useAsync(() => hirer.getEvents(), []);
  const today = new Date().toISOString().slice(0, 10);
  const list = (data || []).filter((e) => (!e.end_date || e.end_date >= today) && e.name.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Header title="Events" subtitle="Upcoming events on Zatrium" onBack={() => navigation.goBack()} />
      <Input value={q} onChangeText={setQ} placeholder="Search events" />
      {loading && !data ? (
        <Loading />
      ) : error ? (
        <ErrorState onRetry={reload} />
      ) : list.length === 0 ? (
        <EmptyState icon="calendar-outline" title="No events found" text="Can't find your event? Request it and we will add it after a quick check." />
      ) : (
        list.map((e) => (
          <Card key={e.id}>
            <Text style={font.h3}>{e.name}</Text>
            <InfoRow icon="calendar-outline" text={formatRange(e.start_date, e.days)} />
            <InfoRow icon="location-outline" text={[e.location, e.address].filter(Boolean).join(' · ')} />
            {e.organizer ? <InfoRow icon="business-outline" text={e.organizer} /> : null}
            <Button title="Find staff" style={{ height: 40, marginTop: spacing.md }} onPress={() => navigation.navigate('HirerTabs', { screen: 'Search', params: { eventId: e.id } })} />
          </Card>
        ))
      )}
      <View style={{ height: spacing.sm }} />
      <Button title="Request a new event" variant="outline" icon="add" onPress={() => navigation.navigate('AddEvent')} />
    </Screen>
  );
}
