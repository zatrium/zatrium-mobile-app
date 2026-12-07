import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar, Button, Card, EmptyState, ErrorState, Header, Loading, Screen, VerifiedTag } from '../../components';
import StickyFooter from '../../components/StickyFooter';
import { hirer } from '../../api/services';
import { errorMessage } from '../../api/client';
import useAsync from '../../utils/useAsync';
import { formatDate, formatINR } from '../../utils/format';
import { colors, font, spacing } from '../../theme';
import { showAlert } from '../../components/AppAlert';

export default function StaffPickScreen({ navigation, route }) {
  const { requirement } = route.params;
  const needed = (requirement.roles || []).reduce((a, r) => a + r.count, 0);

  const { data, loading, error, reload } = useAsync(
    () =>
      hirer.getStaff({
        roles: (requirement.roles || []).map((r) => r.role),
        city: requirement.city,
        date: requirement.date,
      }),
    []
  );

  const [selected, setSelected] = useState([]);
  const [paying, setPaying] = useState(false);

  const toggle = (id) => setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const total = (data || []).filter((s) => selected.includes(s.id)).reduce((sum, s) => sum + (s.rate_per_day || 0), 0);

  const pay = async () => {
    setPaying(true);
    try {
      const booking = await hirer.createBooking({ requirement, staffIds: selected, total });
      showAlert('Booking confirmed ✅', 'You will find the invoice and OTPs in the booking details.');
      navigation.popToTop();
      navigation.navigate('BookingDetail', { id: booking.id });
    } catch (err) {
      showAlert('Booking failed', errorMessage(err));
    } finally {
      setPaying(false);
    }
  };

  const confirmPay = () => {
    const short = needed - selected.length;
    const msg =
      `${selected.length} staff · ${formatINR(total)}\n\n` +
      (short > 0 ? `Note: you requested ${needed} staff but have selected ${selected.length}.\n\n` : '') +
      'Payment is required upfront to lock your booking.';
    showAlert('Payment confirm karein?', msg, [
      { text: 'Cancel', style: 'cancel' },
      { text: `Pay ${formatINR(total)}`, onPress: pay },
    ]);
  };

  return (
    <Screen
      footer={
        <StickyFooter>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm }}>
            <Text style={font.small}>
              {selected.length} / {needed} selected
            </Text>
            <Text style={[font.h3]}>{formatINR(total)}</Text>
          </View>
          <Button title="Pay & confirm booking" icon="lock-closed" disabled={selected.length === 0} loading={paying} onPress={confirmPay} />
        </StickyFooter>
      }
    >
      <Header title="Select staff" subtitle={`${requirement.event_name} · ${formatDate(requirement.date)}`} onBack={() => navigation.goBack()} />

      <View style={styles.need}>
        {(requirement.roles || []).map((r) => (
          <Text key={r.role} style={styles.needText}>
            {r.count} × {r.role}
          </Text>
        ))}
      </View>

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorState onRetry={reload} />
      ) : (data || []).length === 0 ? (
        <EmptyState icon="people-outline" title="No staff available right now" text="Try a different date or role." />
      ) : (
        data.map((s) => {
          const on = selected.includes(s.id);
          return (
            <Card key={s.id} onPress={() => toggle(s.id)} style={on && { borderWidth: 2, borderColor: colors.primary }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Avatar name={s.name} />
                <View style={{ flex: 1 }}>
                  <Text style={font.h3}>{s.name}</Text>
                  <Text style={font.small}>{s.role}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 }}>
                    {s.verified ? <VerifiedTag /> : null}
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                      <Ionicons name="star" size={12} color="#F59E0B" />
                      <Text style={font.small}>
                        {s.rating} · {s.events_done} events
                      </Text>
                    </View>
                  </View>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 6 }}>
                  <Text style={font.h3}>{formatINR(s.rate_per_day)}</Text>
                  <Text style={font.small}>/ day</Text>
                  <Ionicons name={on ? 'checkmark-circle' : 'ellipse-outline'} size={24} color={on ? colors.primary : '#CBD5E1'} />
                </View>
              </View>
            </Card>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  need: {
    backgroundColor: colors.primaryLight,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.lg,
    gap: 2,
  },
  needText: { color: colors.primaryDark, fontWeight: '700', fontSize: 13 },
});
