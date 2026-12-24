import React, { useCallback } from 'react';
import { Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Card, EmptyState, ErrorState, Header, Loading, Screen, StatusBadge } from '../../components';
import { hirer } from '../../api/services';
import useAsync from '../../utils/useAsync';
import { formatDateTime, formatINR } from '../../utils/format';
import { colors, font, spacing } from '../../theme';

// Payments are the bookings that were paid (or are waiting to be paid)
export default function PaymentsScreen({ navigation }) {
  const { data, loading, error, reload, refreshing, refresh } = useAsync(() => hirer.getBookings({ pageSize: 50 }), []);
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [])
  );
  const list = data?.results || [];

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Header title="Payments" subtitle="Your payment records" onBack={() => navigation.goBack()} />
      {loading && !data ? (
        <Loading />
      ) : error ? (
        <ErrorState onRetry={reload} />
      ) : list.length === 0 ? (
        <EmptyState icon="card-outline" title="No payments" text="Payments for your bookings will appear here." />
      ) : (
        list.map((b) => {
          const paid = ['awaiting_talent_confirmation', 'confirmed', 'action_required'].includes(b.status);
          return (
            <Card key={b.ref} onPress={() => navigation.navigate('PaymentDetail', { ref: b.ref })}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <Text style={[font.h3, { flex: 1 }]} numberOfLines={2}>
                  {b.event.name}
                </Text>
                <StatusBadge status={paid ? 'paid' : b.status === 'held' ? 'unpaid' : b.status} />
              </View>
              <View style={{ marginTop: spacing.md, gap: 3 }}>
                <Line label="Booking" value={b.ref} />
                <Line label="Date" value={formatDateTime(b.created_at)} />
              </View>
              <Text style={[font.h2, { marginTop: spacing.md }]}>{formatINR(b.total)}</Text>
            </Card>
          );
        })
      )}
    </Screen>
  );
}

function Line({ label, value }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
      <Text style={font.small}>{label}</Text>
      <Text style={[font.small, { color: colors.text, fontWeight: '600', flexShrink: 1 }]} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}
