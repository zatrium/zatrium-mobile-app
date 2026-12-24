import React, { useCallback } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Card, EmptyState, ErrorState, Header, Loading, Screen } from '../../components';
import { hirer } from '../../api/services';
import useAsync from '../../utils/useAsync';
import { formatDateTime } from '../../utils/format';
import { colors, font, spacing } from '../../theme';

export default function NotificationsScreen({ navigation }) {
  const { data, loading, error, reload, refreshing, refresh } = useAsync(() => hirer.getNotifications(), []);
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [])
  );

  const unread = (data || []).filter((n) => !n.read).length;
  const markAll = async () => {
    try {
      await hirer.markNotificationsRead();
    } finally {
      reload();
    }
  };
  const open = async (n) => {
    if (!n.read && n.id) hirer.markNotificationRead(n.id).catch(() => {});
    if (n.booking_ref) navigation.navigate('BookingDetail', { ref: n.booking_ref });
    else reload();
  };

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Header title="Notifications" subtitle={unread ? `${unread} unread` : 'You are all caught up'} onBack={() => navigation.goBack()} />
      {unread ? (
        <Pressable onPress={markAll} style={{ alignSelf: 'flex-end', marginBottom: spacing.md }} hitSlop={8}>
          <Text style={{ color: colors.primary, fontWeight: '700' }}>Mark all as read</Text>
        </Pressable>
      ) : null}

      {loading && !data ? (
        <Loading />
      ) : error ? (
        <ErrorState onRetry={reload} />
      ) : (data || []).length === 0 ? (
        <EmptyState icon="notifications-outline" title="No notifications yet" text="Updates about your bookings will appear here." />
      ) : (
        data.map((n, i) => (
          <Card key={n.id ?? i} onPress={() => open(n)} style={!n.read && { borderColor: colors.primary }}>
            <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="notifications-outline" size={18} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[font.h3, { fontSize: 15 }]}>{n.title}</Text>
                {n.text ? <Text style={[font.small, { marginTop: 2 }]}>{n.text}</Text> : null}
                {n.created_at ? <Text style={[font.small, { marginTop: 4, fontSize: 11 }]}>{formatDateTime(n.created_at)}</Text> : null}
              </View>
              {!n.read ? <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: '#F43E6A', marginTop: 6 }} /> : null}
            </View>
          </Card>
        ))
      )}
    </Screen>
  );
}
