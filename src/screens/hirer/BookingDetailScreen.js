import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Avatar, Button, Card, ErrorState, Header, InfoRow, Loading, Screen, SectionTitle, StatusBadge } from '../../components';
import { PriceRow } from './CheckoutScreen';
import { useAuth } from '../../context/AuthContext';
import { hirer } from '../../api/services';
import { errorMessage } from '../../api/client';
import { showAlert } from '../../components/AppAlert';
import { payBooking } from '../../utils/payFlow';
import useAsync from '../../utils/useAsync';
import { formatDate, formatDateTime, formatINR, formatRange } from '../../utils/format';
import { colors, font, spacing } from '../../theme';

const STATUS_TEXT = {
  held: 'Your booking is on hold. Pay before the hold ends to confirm it.',
  awaiting_talent_confirmation: 'Payment received. Waiting for the staff to confirm.',
  confirmed: 'Booking confirmed. Payment received.',
  action_required: 'One or more staff could not take the booking. Please choose a replacement.',
  expired: 'The hold ended before payment, so this booking expired.',
  cancelled: 'This booking was cancelled.',
};

const slotLine = (slots) => (slots.length ? `${slots.map((s) => formatDate(s.date)).join(', ')} · ${slots[0].start_time}–${slots[0].end_time}` : '');

export default function BookingDetailScreen({ navigation, route }) {
  const { ref, paid, pending } = route.params;
  const { user } = useAuth();
  const { data: b, loading, error, reload, refreshing, refresh } = useAsync(() => hirer.getBooking(ref), [ref]);
  const [busy, setBusy] = useState(false);

  const run = async (fn, failTitle) => {
    setBusy(true);
    try {
      await fn();
      await reload();
    } catch (err) {
      showAlert(failTitle, errorMessage(err));
      reload();
    } finally {
      setBusy(false);
    }
  };

  const payNow = () =>
    run(async () => {
      const { payment } = await hirer.startPayment(ref);
      const result = await payBooking({ ref, payment, user });
      if (result === 'cancelled') showAlert('Payment not completed', 'You can try again before the hold ends.');
      if (result === 'pending') showAlert('Payment is being confirmed', 'We will update this booking as soon as the payment is confirmed.');
    }, 'Payment failed');

  const cancel = () =>
    showAlert('Cancel this booking?', 'The hold will be released.', [
      { text: 'Keep booking', style: 'cancel' },
      { text: 'Cancel booking', style: 'destructive', onPress: () => run(() => hirer.cancelBooking(ref), 'Could not cancel') },
    ]);

  const withdraw = (it) =>
    showAlert(`Withdraw ${it.name}?`, 'The offer to this staff member will be withdrawn.', [
      { text: 'Keep', style: 'cancel' },
      { text: 'Withdraw', style: 'destructive', onPress: () => run(() => hirer.withdrawItem(ref, it.ref), 'Could not withdraw') },
    ]);

  const choose = (it, action) =>
    navigation.navigate('Replace', { eventId: b.event.id, role: it.role.code, replace: { ref, itemRef: it.ref, action } });

  const hasPayment = !!b?.payment && ['awaiting_talent_confirmation', 'confirmed', 'action_required'].includes(b.status);

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Header title="Booking" subtitle={ref} onBack={() => navigation.goBack()} />

      {loading && !b ? (
        <Loading />
      ) : error || !b ? (
        <ErrorState onRetry={reload} />
      ) : (
        <>
          {paid || pending ? (
            <Card style={{ backgroundColor: colors.successBg, borderColor: colors.successBg }}>
              <Text style={{ color: colors.success, fontWeight: '700' }}>{pending ? 'Payment is being confirmed' : 'Payment received. Thank you!'}</Text>
            </Card>
          ) : null}

          <Card>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
              <Text style={[font.h2, { flex: 1 }]}>{b.event.name}</Text>
              <StatusBadge status={b.status} />
            </View>
            <InfoRow icon="calendar-outline" text={formatRange(b.event.start_date, b.event.days)} />
            <InfoRow icon="location-outline" text={[b.event.location, b.event.address].filter(Boolean).join(' · ')} />
            <Text style={[font.small, { marginTop: spacing.md }]}>{STATUS_TEXT[b.status] || ''}</Text>
            {b.status === 'held' && b.hold_expires_at ? <Text style={{ color: colors.warn, fontWeight: '700', marginTop: 4 }}>Hold ends {formatDateTime(b.hold_expires_at)}</Text> : null}
          </Card>

          <SectionTitle>Staff ({b.items.length})</SectionTitle>
          {b.items.map((it) => (
            <Card key={it.ref}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Avatar name={it.name} />
                <View style={{ flex: 1 }}>
                  <Text style={font.h3}>{it.name}</Text>
                  <Text style={font.small}>{it.role.name}</Text>
                </View>
                <StatusBadge status={it.status} />
              </View>
              <Text style={[font.small, { marginTop: spacing.sm }]}>{slotLine(it.slots)}</Text>
              <Text style={[font.small, { marginTop: 2 }]}>
                {it.quantity} × {formatINR(it.unit_price)} = {formatINR(it.amount)}
              </Text>
              {it.actions.length ? (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.md }}>
                  {it.actions.includes('replace') ? <Button title="Replace" variant="outline" style={{ height: 40, paddingHorizontal: 16 }} onPress={() => choose(it, 'replace')} /> : null}
                  {it.actions.includes('fill') ? <Button title="Choose staff" variant="outline" style={{ height: 40, paddingHorizontal: 16 }} onPress={() => choose(it, 'fill')} /> : null}
                  {it.actions.includes('withdraw') ? <Button title="Withdraw" variant="danger" style={{ height: 40, paddingHorizontal: 16 }} onPress={() => withdraw(it)} /> : null}
                </View>
              ) : null}
            </Card>
          ))}

          <SectionTitle>Payment</SectionTitle>
          <Card>
            <PriceRow label="Staff charges" value={formatINR(b.price.staff_charges)} />
            {b.price.discount > 0 ? <PriceRow label="Discount" value={`- ${formatINR(b.price.discount)}`} /> : null}
            <PriceRow label="Convenience fee" value={formatINR(b.price.convenience_fee)} />
            <PriceRow label={`Tax (${b.price.tax_percent}%)`} value={formatINR(b.price.tax_amount)} />
            <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 4 }} />
            <PriceRow label="Total" value={formatINR(b.price.total)} bold />
            {b.payment?.refund_reason ? <Text style={[font.small, { marginTop: 6 }]}>Refund: {b.payment.refund_reason}</Text> : null}

            <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
              {b.status === 'held' ? <Button title="Pay now" icon="lock-closed" loading={busy} onPress={payNow} /> : null}
              {hasPayment ? <Button title="View payment details" icon="receipt-outline" variant="outline" onPress={() => navigation.navigate('PaymentDetail', { ref })} /> : null}
              {b.status === 'held' ? <Button title="Cancel booking" variant="danger" disabled={busy} onPress={cancel} /> : null}
            </View>
          </Card>
          <View style={{ height: spacing.lg }} />
        </>
      )}
    </Screen>
  );
}
