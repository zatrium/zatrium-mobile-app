import React from 'react';
import { Share, Text, View } from 'react-native';
import { Button, Card, ErrorState, Header, Loading, Screen, SectionTitle, StatusBadge } from '../../components';
import { hirer } from '../../api/services';
import { showAlert } from '../../components/AppAlert';
import useAsync from '../../utils/useAsync';
import { formatDateTime, formatINR, formatRange } from '../../utils/format';
import { font } from '../../theme';

function Row({ label, value, bold }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, gap: 12 }}>
      <Text style={font.small}>{label}</Text>
      <Text style={[font.body, { flex: 1, textAlign: 'right', fontWeight: bold ? '800' : '600' }]}>{value}</Text>
    </View>
  );
}

const receiptText = (b) =>
  [
    'ZATRIUM · PAYMENT RECEIPT',
    '',
    `Booking: ${b.ref}`,
    `Payment reference: ${b.payment?.ref || '-'}`,
    `Date: ${formatDateTime(b.confirmed_at || b.created_at)}`,
    '',
    `Event: ${b.event.name}`,
    `Dates: ${formatRange(b.event.start_date, b.event.days)}`,
    `Venue: ${b.event.location}`,
    '',
    ...b.items.map((i) => `${i.name} (${i.role.name}): ${formatINR(i.amount)}`),
    '',
    `Staff charges: ${formatINR(b.price.staff_charges)}`,
    `Convenience fee: ${formatINR(b.price.convenience_fee)}`,
    `Tax (${b.price.tax_percent}%): ${formatINR(b.price.tax_amount)}`,
    `Total paid: ${formatINR(b.price.total)}`,
  ].join('\n');

export default function PaymentDetailScreen({ navigation, route }) {
  const { ref } = route.params;
  const { data: b, loading, error, reload } = useAsync(() => hirer.getBooking(ref), [ref]);
  const paid = !!b?.payment && ['awaiting_talent_confirmation', 'confirmed', 'action_required'].includes(b.status);

  const share = async () => {
    try {
      await Share.share({ title: `Receipt ${b.ref}`, message: receiptText(b) });
    } catch (e) {
      showAlert('Could not share the receipt', 'Please try again.');
    }
  };

  return (
    <Screen>
      <Header title="Payment details" onBack={() => navigation.goBack()} />
      {loading ? (
        <Loading />
      ) : error || !b ? (
        <ErrorState onRetry={reload} />
      ) : (
        <>
          <Card>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <Text style={font.small}>{paid ? 'Amount paid' : 'Amount'}</Text>
                <Text style={font.h1}>{formatINR(b.price.total)}</Text>
              </View>
              <StatusBadge status={paid ? 'paid' : b.status === 'held' ? 'unpaid' : b.status} />
            </View>
          </Card>

          <SectionTitle>Transaction</SectionTitle>
          <Card>
            <Row label="Booking" value={b.ref} />
            <Row label="Payment reference" value={b.payment?.ref || 'Not paid yet'} />
            <Row label="Date and time" value={formatDateTime(paid ? b.confirmed_at || b.created_at : b.created_at)} />
            <Row label="Payment status" value={b.payment?.status || '-'} />
          </Card>

          <SectionTitle>Booking</SectionTitle>
          <Card>
            <Row label="Event" value={b.event.name} />
            <Row label="Dates" value={formatRange(b.event.start_date, b.event.days)} />
            <Row label="Venue" value={b.event.location} />
            {b.items.map((i) => (
              <Row key={i.ref} label={`${i.name} (${i.role.name})`} value={formatINR(i.amount)} />
            ))}
            <Row label="Convenience fee" value={formatINR(b.price.convenience_fee)} />
            <Row label={`Tax (${b.price.tax_percent}%)`} value={formatINR(b.price.tax_amount)} />
            <Row label="Total" value={formatINR(b.price.total)} bold />
          </Card>

          <View style={{ marginTop: 16, gap: 8 }}>
            {paid ? <Button title="Share receipt" icon="share-outline" onPress={share} /> : null}
            <Button title="View booking" variant="outline" onPress={() => navigation.navigate('BookingDetail', { ref: b.ref })} />
          </View>
        </>
      )}
    </Screen>
  );
}
