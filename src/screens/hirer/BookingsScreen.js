import React, { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Button, Chip, EmptyState, ErrorState, Header, Loading, Screen } from '../../components';
import BookingCard from '../../components/BookingCard';
import { hirer } from '../../api/services';
import useAsync from '../../utils/useAsync';
import { spacing } from '../../theme';

const TABS = [
  { key: 'all', label: 'All', match: () => true },
  { key: 'active', label: 'Active', match: (s) => ['held', 'awaiting_talent_confirmation', 'action_required'].includes(s) },
  { key: 'confirmed', label: 'Confirmed', match: (s) => s === 'confirmed' },
  { key: 'closed', label: 'Cancelled', match: (s) => ['cancelled', 'expired'].includes(s) },
];

export default function BookingsScreen({ navigation }) {
  const [tab, setTab] = useState('all');
  const { data, loading, error, reload, refreshing, refresh } = useAsync(() => hirer.getBookings({ pageSize: 50 }), []);
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [])
  );

  const all = data?.results || [];
  const active = TABS.find((t) => t.key === tab);
  const list = all.filter((b) => active.match(b.status));

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Header title="Bookings" subtitle="Your staff bookings" />
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: spacing.md }}>
          {TABS.map((t) => (
            <Chip key={t.key} label={`${t.label} (${all.filter((b) => t.match(b.status)).length})`} selected={tab === t.key} onPress={() => setTab(t.key)} />
          ))}
        </ScrollView>
      </View>

      {loading && !data ? (
        <Loading />
      ) : error ? (
        <ErrorState onRetry={reload} />
      ) : list.length === 0 ? (
        <EmptyState icon="calendar-outline" title="No bookings here" text="Your bookings will appear here." action={tab === 'all' ? <Button title="Find staff" onPress={() => navigation.navigate('Search')} /> : null} />
      ) : (
        list.map((b) => <BookingCard key={b.ref} booking={b} onPress={() => navigation.navigate('BookingDetail', { ref: b.ref })} />)
      )}
    </Screen>
  );
}
