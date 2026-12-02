import React, { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Card, Chip, EmptyState, ErrorState, Header, InfoRow, Loading, Screen, StatusBadge } from '../../components';
import { staff } from '../../api/services';
import useAsync from '../../utils/useAsync';
import { formatDate, formatINR } from '../../utils/format';
import { font, spacing } from '../../theme';

const FILTERS = [
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'done', label: 'Completed' },
];

export default function MyWorkScreen({ navigation }) {
  const [filter, setFilter] = useState('upcoming');
  const { data, loading, error, reload, refreshing, refresh } = useAsync(() => staff.getAssignments(), []);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [])
  );

  const list = (data || []).filter((a) => (filter === 'done' ? a.status === 'completed' : a.status !== 'completed'));

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Header title="My work" subtitle="Your confirmed assignments" />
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
          icon="checkmark-done-circle-outline"
          title={filter === 'done' ? 'No completed work yet' : 'No upcoming assignments'}
          text="Confirm an assignment from the “Find work” tab."
        />
      ) : (
        list.map((a) => (
          <Card key={a.id} onPress={() => navigation.navigate('AssignmentDetail', { id: a.id })}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
              <Text style={[font.h3, { flex: 1 }]}>{a.event_name}</Text>
              <StatusBadge status={a.status} />
            </View>
            <Text style={[font.small, { fontWeight: '700', marginTop: 2 }]}>{a.role}</Text>
            <InfoRow icon="calendar-outline" text={formatDate(a.date)} />
            <InfoRow icon="location-outline" text={`${a.venue} · ${a.city}`} />
            <Text style={[font.h3, { marginTop: 8 }]}>{formatINR(a.pay)}</Text>
          </Card>
        ))
      )}
    </Screen>
  );
}
