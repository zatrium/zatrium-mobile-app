import React, { useCallback, useState } from 'react';
import { View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Button, Chip, EmptyState, ErrorState, Header, Loading, Screen } from '../../components';
import BookingCard from '../../components/BookingCard';
import { hirer } from '../../api/services';
import useAsync from '../../utils/useAsync';
import { spacing } from '../../theme';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' },
];

export default function BookingsScreen({ navigation }) {
  const [filter, setFilter] = useState('all');
  const { data, loading, error, reload, refreshing, refresh } = useAsync(() => hirer.getBookings(), []);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [])
  );

  const list = (data || []).filter((b) => {
    if (filter === 'completed') return b.status === 'completed';
    if (filter === 'upcoming') return b.status !== 'completed' && b.status !== 'cancelled';
    return true;
  });

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Header title="Bookings" subtitle="All your events" />
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: spacing.lg }}>
        {FILTERS.map((f) => (
          <Chip key={f.key} label={f.label} selected={filter === f.key} onPress={() => setFilter(f.key)} />
        ))}
      </View>

      {loading && !data ? (
        <Loading />
      ) : error ? (
        <ErrorState onRetry={reload} />
      ) : list.length === 0 ? (
        <EmptyState
          title="No bookings found"
          text="Post a new requirement and book staff."
          action={<Button title="New requirement" onPress={() => navigation.navigate('NewRequirement')} />}
        />
      ) : (
        list.map((b) => <BookingCard key={b.id} booking={b} onPress={() => navigation.navigate('BookingDetail', { id: b.id })} />)
      )}
    </Screen>
  );
}
