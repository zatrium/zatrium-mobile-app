import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card, EmptyState, ErrorState, Header, Loading, Screen, SectionTitle, StatusBadge } from '../../components';
import { staff } from '../../api/services';
import useAsync from '../../utils/useAsync';
import { formatDate, formatINR } from '../../utils/format';
import { colors, font, radius, spacing } from '../../theme';

export default function PayoutsScreen() {
  const { data, loading, error, reload, refreshing, refresh } = useAsync(() => staff.getPayouts(), []);

  const sum = (status) => (data || []).filter((p) => p.status === status).reduce((a, p) => a + p.amount, 0);

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Header title="Payouts" subtitle="Your earnings" />

      {loading && !data ? (
        <Loading />
      ) : error ? (
        <ErrorState onRetry={reload} />
      ) : (
        <>
          <View style={styles.summary}>
            <View style={{ flex: 1 }}>
              <Text style={styles.sumLabel}>Received</Text>
              <Text style={styles.sumValue}>{formatINR(sum('paid'))}</Text>
            </View>
            <View style={styles.divider} />
            <View style={{ flex: 1 }}>
              <Text style={styles.sumLabel}>Upcoming</Text>
              <Text style={styles.sumValue}>{formatINR(sum('upcoming'))}</Text>
            </View>
          </View>

          <SectionTitle>History</SectionTitle>
          {(data || []).length === 0 ? (
            <EmptyState icon="wallet-outline" title="No payouts yet" text="Payouts will appear here after you complete an assignment." />
          ) : (
            data.map((p) => (
              <Card key={p.id}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <View style={{ flex: 1 }}>
                    <Text style={font.h3}>{p.event_name}</Text>
                    <Text style={font.small}>
                      {formatDate(p.date)}
                      {p.paid_on ? ` · Paid ${formatDate(p.paid_on)}` : ''}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 6 }}>
                    <Text style={font.h3}>{formatINR(p.amount)}</Text>
                    <StatusBadge status={p.status} />
                  </View>
                </View>
              </Card>
            ))
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: {
    flexDirection: 'row',
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: spacing.xl,
  },
  divider: { width: 1, backgroundColor: 'rgba(255,255,255,0.3)', marginHorizontal: spacing.lg },
  sumLabel: { color: '#DCE3FF', fontSize: 12, fontWeight: '600' },
  sumValue: { color: '#fff', fontSize: 26, fontWeight: '900', marginTop: 4 },
});
