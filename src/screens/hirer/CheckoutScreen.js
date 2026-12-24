import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Button, Card, ErrorState, Header, InfoRow, Loading, Screen, SectionTitle } from '../../components';
import StickyFooter from '../../components/StickyFooter';
import { useAuth } from '../../context/AuthContext';
import { hirer } from '../../api/services';
import { errorMessage } from '../../api/client';
import { showAlert } from '../../components/AppAlert';
import { payBooking } from '../../utils/payFlow';
import useAsync from '../../utils/useAsync';
import { formatINR, formatRange } from '../../utils/format';
import { colors, font, spacing } from '../../theme';

export function PriceRow({ label, value, bold }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 }}>
      <Text style={[font.body, bold && { fontWeight: '800' }]}>{label}</Text>
      <Text style={[font.body, { fontWeight: bold ? '800' : '600' }]}>{value}</Text>
    </View>
  );
}

// Price breakdown, then the booking is created (held) and paid with Razorpay
export default function CheckoutScreen({ navigation, route }) {
  const { eventId } = route.params;
  const { user } = useAuth();
  const [paying, setPaying] = useState(false);

  const { data, loading, error, reload } = useAsync(async () => {
    const team = await hirer.getTeam(eventId);
    if (!team || !team.items.length) throw new Error('Your team is empty.');
    const quote = await hirer.getQuote({ eventId, revision: team.revision });
    return { team, quote };
  }, [eventId]);

  const pay = async () => {
    setPaying(true);
    let ref = null;
    try {
      const { team, quote } = data;
      const { booking, payment } = await hirer.createBooking({ eventId, revision: team.revision, quoteToken: quote.token });
      ref = booking.ref;
      const result = await payBooking({ ref, payment, user });
      if (result === 'cancelled') showAlert('Payment not completed', 'Your booking is on hold. You can pay from the booking screen before the hold ends.');
      navigation.replace('BookingDetail', { ref, paid: result === 'paid', pending: result === 'pending' });
    } catch (err) {
      if (ref) {
        showAlert('Payment not completed', `${errorMessage(err)}\n\nYour booking is on hold. You can pay from the booking screen.`);
        navigation.replace('BookingDetail', { ref });
      } else {
        showAlert('Could not create the booking', errorMessage(err));
        reload();
      }
    } finally {
      setPaying(false);
    }
  };

  const q = data?.quote;
  const team = data?.team;

  return (
    <Screen
      footer={
        q ? (
          <StickyFooter>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm }}>
              <Text style={font.small}>Total to pay</Text>
              <Text style={font.h3}>{formatINR(q.total)}</Text>
            </View>
            <Button title="Pay now" icon="lock-closed" loading={paying} onPress={pay} />
          </StickyFooter>
        ) : null
      }
    >
      <Header title="Review and pay" onBack={() => navigation.goBack()} />
      {loading ? (
        <Loading />
      ) : error || !q ? (
        <ErrorState onRetry={reload} />
      ) : (
        <>
          <Card>
            <Text style={font.h3}>{team.event.name}</Text>
            <InfoRow icon="calendar-outline" text={formatRange(team.event.start_date, team.event.days)} />
            <InfoRow icon="location-outline" text={team.event.location} />
          </Card>

          <SectionTitle>Staff</SectionTitle>
          <Card>
            {q.lines.map((l, i) => (
              <View key={i} style={[{ paddingVertical: 8 }, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
                <Text style={font.body}>
                  {l.talent} · {l.role}
                </Text>
                <Text style={font.small}>
                  {l.quantity} × {formatINR(l.unit_price)} = {formatINR(l.amount)}
                </Text>
              </View>
            ))}
          </Card>

          <SectionTitle>Price</SectionTitle>
          <Card>
            <PriceRow label="Staff charges" value={formatINR(q.staff_charges)} />
            {q.discount > 0 ? <PriceRow label="Discount" value={`- ${formatINR(q.discount)}`} /> : null}
            <PriceRow label="Convenience fee" value={formatINR(q.convenience_fee)} />
            <PriceRow label={`Tax (${q.tax_percent}%)`} value={formatINR(q.tax_amount)} />
            <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 4 }} />
            <PriceRow label="Total" value={formatINR(q.total)} bold />
          </Card>
          <Text style={[font.small, { marginTop: spacing.md }]}>
            After payment, each staff member is asked to confirm. Your booking is confirmed once they accept.
          </Text>
          <View style={{ height: spacing.lg }} />
        </>
      )}
    </Screen>
  );
}
