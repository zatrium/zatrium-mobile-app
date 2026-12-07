import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Button, Card, ErrorState, Header, InfoRow, Loading, Screen, SectionTitle, StatusBadge } from '../../components';
import { OtpBox } from '../hirer/BookingDetailScreen';
import { staff } from '../../api/services';
import { errorMessage } from '../../api/client';
import { USE_MOCK } from '../../config';
import useAsync from '../../utils/useAsync';
import { formatDate, formatINR } from '../../utils/format';
import { colors, font, spacing } from '../../theme';
import { showAlert } from '../../components/AppAlert';

export default function AssignmentDetailScreen({ navigation, route }) {
  const { id } = route.params;
  const { data: a, loading, error, reload, refreshing, refresh } = useAsync(() => staff.getAssignment(id), [id]);
  const [busy, setBusy] = useState(false);

  const demoAdvance = async () => {
    setBusy(true);
    try {
      await staff.demoAdvance(id);
      await reload();
    } catch (err) {
      showAlert('Error', errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Header title="Assignment" onBack={() => navigation.goBack()} />

      {loading && !a ? (
        <Loading />
      ) : error || !a ? (
        <ErrorState onRetry={reload} />
      ) : (
        <>
          <Card>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
              <Text style={[font.h2, { flex: 1 }]}>{a.event_name}</Text>
              <StatusBadge status={a.status} />
            </View>
            <Text style={[font.body, { color: colors.primary, fontWeight: '700', marginTop: 4 }]}>{a.role}</Text>
            <InfoRow icon="calendar-outline" text={formatDate(a.date)} />
            <InfoRow icon="location-outline" text={`${a.venue} · ${a.city}`} />
            <InfoRow icon="cash-outline" text={`Pay: ${formatINR(a.pay)}`} />
          </Card>

          {a.status !== 'completed' && a.entry_otp ? (
            <>
              <SectionTitle>Check-in / Check-out</SectionTitle>
              <Card>
                <View style={{ gap: spacing.lg }}>
                  <OtpBox label="ENTRY OTP" code={a.entry_otp} hint={a.checked_in_at ? `Checked in ${a.checked_in_at}` : 'Share this OTP when you arrive at the event'} />
                  <OtpBox label="EXIT OTP" code={a.exit_otp} hint="Share this OTP when you check out after the event" />
                </View>
              </Card>
            </>
          ) : null}

          {a.status === 'completed' ? (
            <>
              <SectionTitle>Summary</SectionTitle>
              <Card>
                <InfoRow icon="log-in-outline" text={`Checked in: ${a.checked_in_at || '—'}`} />
                <InfoRow icon="log-out-outline" text={`Checked out: ${a.checked_out_at || '—'}`} />
                <Text style={[font.small, { marginTop: spacing.md }]}>Your payout is released after check-out. See the “Payouts” tab.</Text>
              </Card>
            </>
          ) : null}

          {USE_MOCK && a.status !== 'completed' ? (
            <Button
              title={a.status === 'confirmed' ? 'Demo: mark checked-in' : 'Demo: mark checked-out'}
              variant="outline"
              onPress={demoAdvance}
              loading={busy}
              style={{ marginTop: spacing.md }}
            />
          ) : null}
        </>
      )}
    </Screen>
  );
}
