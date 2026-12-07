import React, { useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { Avatar, Button, Card, ErrorState, Header, InfoRow, Loading, Screen, SectionTitle, StatusBadge } from '../../components';
import { hirer } from '../../api/services';
import { errorMessage } from '../../api/client';
import useAsync from '../../utils/useAsync';
import { formatDate, formatINR } from '../../utils/format';
import { colors, font, radius, spacing } from '../../theme';
import { showAlert } from '../../components/AppAlert';

export function OtpBox({ label, code, hint }) {
  return (
    <View style={styles.otpBox}>
      <Text style={styles.otpLabel}>{label}</Text>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
        {String(code || '----')
          .split('')
          .map((d, i) => (
            <View key={i} style={styles.otpDigit}>
              <Text style={styles.otpDigitText}>{d}</Text>
            </View>
          ))}
      </View>
      {hint ? <Text style={[font.small, { marginTop: 8 }]}>{hint}</Text> : null}
    </View>
  );
}

export default function BookingDetailScreen({ navigation, route }) {
  const { id } = route.params;
  const { data: b, loading, error, reload, refreshing, refresh } = useAsync(() => hirer.getBooking(id), [id]);
  const [paying, setPaying] = useState(false);

  const payNow = async () => {
    setPaying(true);
    try {
      await hirer.payBooking(id);
      await reload();
    } catch (err) {
      showAlert('Payment failed', errorMessage(err));
    } finally {
      setPaying(false);
    }
  };

  const openInvoice = () => {
    if (b?.invoice_url) Linking.openURL(b.invoice_url).catch(() => showAlert('Could not open the invoice'));
  };

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Header title="Booking" onBack={() => navigation.goBack()} />

      {loading && !b ? (
        <Loading />
      ) : error || !b ? (
        <ErrorState onRetry={reload} />
      ) : (
        <>
          <Card>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
              <Text style={[font.h2, { flex: 1 }]}>{b.event_name}</Text>
              <StatusBadge status={b.status} />
            </View>
            <InfoRow icon="calendar-outline" text={formatDate(b.date)} />
            <InfoRow icon="location-outline" text={`${b.venue} · ${b.city}`} />
            <InfoRow icon="people-outline" text={`${b.staff?.length || 0} staff`} />
          </Card>

          {b.entry_otp ? (
            <>
              <SectionTitle>Event-day OTPs</SectionTitle>
              <Card>
                <View style={{ gap: spacing.lg }}>
                  <OtpBox label="ENTRY OTP" code={b.entry_otp} hint="Verified when the staff member arrives" />
                  <OtpBox label="EXIT OTP" code={b.exit_otp} hint="Used when the staff member checks out" />
                </View>
              </Card>
            </>
          ) : null}

          <SectionTitle>Staff</SectionTitle>
          {(b.staff || []).map((s) => (
            <Card key={s.id}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Avatar name={s.name} />
                <View style={{ flex: 1 }}>
                  <Text style={font.h3}>{s.name}</Text>
                  <Text style={font.small}>{s.role}</Text>
                  {s.checked_in_at ? <Text style={[font.small, { color: colors.success, marginTop: 2 }]}>Checked in {s.checked_in_at}</Text> : null}
                </View>
                <StatusBadge status={s.status} />
              </View>
            </Card>
          ))}

          <SectionTitle>Payment</SectionTitle>
          <Card>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <Text style={font.small}>Total</Text>
                <Text style={font.h1}>{formatINR(b.total_amount)}</Text>
              </View>
              <StatusBadge status={b.payment_status} />
            </View>
            <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
              {b.payment_status !== 'paid' ? (
                <Button title="Pay now & confirm" icon="lock-closed" onPress={payNow} loading={paying} />
              ) : null}
              {b.invoice_url ? <Button title="View GST invoice" icon="document-text-outline" variant="ghost" onPress={openInvoice} /> : null}
            </View>
          </Card>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  otpBox: { alignItems: 'flex-start' },
  otpLabel: { fontSize: 11, fontWeight: '800', letterSpacing: 1, color: colors.muted },
  otpDigit: {
    width: 52,
    height: 60,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpDigitText: { fontSize: 28, fontWeight: '900', color: colors.primary },
});
