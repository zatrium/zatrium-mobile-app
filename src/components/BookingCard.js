import React from 'react';
import { Text, View } from 'react-native';
import { Card, InfoRow, StatusBadge } from './index';
import { colors, font } from '../theme';
import { formatINR, formatRange } from '../utils/format';

// One booking: event, dates, amount and status
export default function BookingCard({ booking, onPress }) {
  const e = booking.event;
  return (
    <Card onPress={onPress}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <Text style={[font.h3, { flex: 1 }]} numberOfLines={2}>
          {e.name}
        </Text>
        <StatusBadge status={booking.status} />
      </View>
      <InfoRow icon="calendar-outline" text={formatRange(e.start_date, e.days)} />
      <InfoRow icon="location-outline" text={e.location} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8, alignItems: 'center' }}>
        <Text style={[font.small, { color: colors.muted }]} numberOfLines={1}>
          {booking.ref}
        </Text>
        <Text style={font.h3}>{formatINR(booking.total)}</Text>
      </View>
    </Card>
  );
}
