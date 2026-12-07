import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Button, Card, EmptyState, ErrorState, Header, InfoRow, Loading, Screen } from '../../components';
import { staff } from '../../api/services';
import { errorMessage } from '../../api/client';
import useAsync from '../../utils/useAsync';
import { formatDate, formatINR, parseISODate } from '../../utils/format';
import { colors, font, radius, spacing } from '../../theme';
import { showAlert } from '../../components/AppAlert';

function DateBlock({ iso }) {
  const d = parseISODate(iso);
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  return (
    <View style={{ width: 52, borderRadius: radius.md, backgroundColor: colors.primaryLight, alignItems: 'center', paddingVertical: 8 }}>
      <Text style={{ fontSize: 20, fontWeight: '900', color: colors.primary }}>{d.getDate()}</Text>
      <Text style={{ fontSize: 10, fontWeight: '800', color: colors.primary }}>{months[d.getMonth()]}</Text>
    </View>
  );
}

export default function JobsScreen() {
  const { data, loading, error, reload, refreshing, refresh } = useAsync(() => staff.getJobs(), []);
  const [busyId, setBusyId] = useState(null);

  const confirm = (job) => {
    showAlert('Confirm this assignment?', `${job.event_name}\n${formatDate(job.date)} · ${job.venue}\n\nPay: ${formatINR(job.pay)}`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Confirm',
        onPress: async () => {
          setBusyId(job.id);
          try {
            await staff.confirmJob(job.id);
            showAlert('Confirmed ✅', 'Find your OTPs and details in the “My work” tab.');
            await reload();
          } catch (err) {
            showAlert('Could not confirm', errorMessage(err));
          } finally {
            setBusyId(null);
          }
        },
      },
    ]);
  };

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Header title="Find work" subtitle="Assignments available for you" />

      {loading && !data ? (
        <Loading />
      ) : error ? (
        <ErrorState onRetry={reload} />
      ) : (data || []).length === 0 ? (
        <EmptyState icon="briefcase-outline" title="No open assignments right now" text="New events will appear here. Keep your availability up to date in your profile." />
      ) : (
        data.map((j) => (
          <Card key={j.id}>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <DateBlock iso={j.date} />
              <View style={{ flex: 1 }}>
                <Text style={font.h3}>{j.event_name}</Text>
                <Text style={[font.small, { color: colors.primary, fontWeight: '700', marginTop: 2 }]}>{j.role}</Text>
                <InfoRow icon="location-outline" text={`${j.venue} · ${j.city}`} />
              </View>
              <Text style={font.h3}>{formatINR(j.pay)}</Text>
            </View>
            <Button title="Confirm assignment" loading={busyId === j.id} onPress={() => confirm(j)} style={{ marginTop: spacing.md, height: 44 }} />
          </Card>
        ))
      )}
    </Screen>
  );
}
