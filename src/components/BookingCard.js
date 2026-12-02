import React from 'react';
import { Text, View } from 'react-native';
import { Card, InfoRow, StatusBadge } from './index';
import { font } from '../theme';
import { formatDate, formatINR } from '../utils/format';

export default function BookingCard({ booking, onPress }) {
  return (
    <Card onPress={onPress}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <Text style={[font.h3, { flex: 1 }]} numberOfLines={2}>
          {booking.event_name}
        </Text>
        <StatusBadge status={booking.status} />
      </View>
      <InfoRow icon="calendar-outline" text={formatDate(booking.date)} />
      <InfoRow icon="location-outline" text={`${booking.venue} · ${booking.city}`} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10, alignItems: 'center' }}>
        <Text style={font.small}>
          {booking.staff?.length || 0} staff · {formatINR(booking.total_amount)}
        </Text>
        <StatusBadge status={booking.payment_status} />
      </View>
    </Card>
  );
}
