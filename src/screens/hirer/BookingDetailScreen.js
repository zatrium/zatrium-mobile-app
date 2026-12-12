import React, { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar, Button, Card, ErrorState, Header, InfoRow, Loading, Screen, SectionTitle, StatusBadge } from '../../components';
import { hirer } from '../../api/services';
import { errorMessage } from '../../api/client';
import useAsync from '../../utils/useAsync';
import { formatDate, formatINR } from '../../utils/format';
import { colors, font, radius, spacing } from '../../theme';
import { BOOTH_ERROR, BOOTH_RE, contactState } from '../../utils/contact';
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

// One accepted staff member: stall/booth number (editable by the hirer) and Fetch Contact Detail
function StaffCard({ staff, booking, onChanged }) {
  const [editing, setEditing] = useState(false);
  const [booth, setBooth] = useState(staff.booth || '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [contact, setContact] = useState(null);
  const [fetching, setFetching] = useState(false);
  const rule = contactState(staff, booking);
  const accepted = rule.state !== 'ineligible';

  const saveBooth = async () => {
    const v = booth.trim();
    if (!BOOTH_RE.test(v)) {
      setError(BOOTH_ERROR);
      return;
    }
    setSaving(true);
    try {
      await hirer.saveBooth(booking.id, staff.id, v);
      setEditing(false);
      setError('');
      onChanged();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const fetchContact = async () => {
    setFetching(true);
    try {
      setContact(await hirer.fetchStaffContact(booking.id, staff.id));
    } catch (err) {
      showAlert('Could not fetch contact details', errorMessage(err));
    } finally {
      setFetching(false);
    }
  };

  return (
    <Card>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Avatar name={staff.name} />
        <View style={{ flex: 1 }}>
          <Text style={font.h3}>{staff.name}</Text>
          <Text style={font.small}>{staff.role}</Text>
          {staff.checked_in_at ? <Text style={[font.small, { color: colors.success, marginTop: 2 }]}>Checked in {staff.checked_in_at}</Text> : null}
        </View>
        <StatusBadge status={staff.status} />
      </View>

      {accepted ? (
        <View style={styles.block}>
          <Text style={styles.blockLabel}>Stall/Booth Number</Text>
          {editing ? (
            <>
              <TextInput
                value={booth}
                onChangeText={(v) => {
                  setBooth(v);
                  setError('');
                }}
                maxLength={10}
                autoCapitalize="characters"
                placeholder="e.g. B-204"
                placeholderTextColor="#94A3B8"
                style={[styles.boothInput, error && { borderColor: colors.danger }]}
              />
              {error ? <Text style={styles.error}>{error}</Text> : null}
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                <Button title="Save" onPress={saveBooth} loading={saving} style={styles.smallBtn} />
                <Button
                  title="Cancel"
                  variant="outline"
                  onPress={() => {
                    setEditing(false);
                    setBooth(staff.booth || '');
                    setError('');
                  }}
                  style={styles.smallBtn}
                />
              </View>
            </>
          ) : (
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={[styles.boothValue, !staff.booth && { color: colors.muted, fontWeight: '600' }]}>{staff.booth || 'Not Assigned'}</Text>
              <Pressable onPress={() => setEditing(true)} hitSlop={8} style={styles.editBtn}>
                <Ionicons name="pencil" size={14} color={colors.navy} />
              </Pressable>
            </View>
          )}

          <Text style={[styles.blockLabel, { marginTop: spacing.lg }]}>Contact details</Text>
          {contact ? (
            <View style={styles.contactBox}>
              <Text style={styles.contactName}>{contact.name}</Text>
              <Text style={styles.contactLine} onPress={() => Linking.openURL(`mailto:${contact.email}`)}>
                {contact.email}
              </Text>
              <Text style={[styles.contactLine, { fontWeight: '700' }]} onPress={() => Linking.openURL(`tel:${contact.phone.replace(/\s/g, '')}`)}>
                {contact.phone}
              </Text>
            </View>
          ) : (
            <>
              <Button
                title="Fetch Contact Detail"
                icon="call-outline"
                onPress={fetchContact}
                loading={fetching}
                disabled={rule.state !== 'ok'}
                style={{ height: 44 }}
              />
              {rule.message ? <Text style={[font.small, { marginTop: 6 }]}>{rule.message}</Text> : null}
            </>
          )}
        </View>
      ) : null}
    </Card>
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
            <StaffCard key={s.id} staff={s} booking={b} onChanged={reload} />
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
  block: { marginTop: spacing.lg, paddingTop: spacing.lg, borderTopWidth: 1, borderTopColor: colors.border },
  blockLabel: { fontSize: 12, fontWeight: '700', color: colors.muted, marginBottom: 6 },
  boothValue: { fontSize: 17, fontWeight: '800', color: colors.navy },
  editBtn: { width: 32, height: 32, borderRadius: 16, borderWidth: 1, borderColor: '#D5E0EE', alignItems: 'center', justifyContent: 'center' },
  boothInput: { height: 46, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: spacing.md, fontSize: 15, color: colors.text, backgroundColor: colors.card },
  error: { color: colors.danger, fontSize: 12, marginTop: 4 },
  smallBtn: { height: 40, paddingHorizontal: 20 },
  contactBox: { backgroundColor: '#F4F9FF', borderColor: '#D5E3F5', borderWidth: 1, borderRadius: radius.md, padding: spacing.md, gap: 4 },
  contactName: { fontSize: 15, fontWeight: '800', color: colors.navy },
  contactLine: { fontSize: 14, color: colors.primary },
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
