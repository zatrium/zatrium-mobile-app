import React, { useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, EmptyState, ErrorState, Loading, Screen, SectionTitle } from '../../components';
import BookingCard from '../../components/BookingCard';
import { useAuth } from '../../context/AuthContext';
import { hirer } from '../../api/services';
import useAsync from '../../utils/useAsync';
import { ROLES } from '../../config';
import { colors, font, radius, spacing } from '../../theme';

const ROLE_ICONS = {
  'Booth host/hostess': 'people-outline',
  'Registration desk': 'clipboard-outline',
  'Photographer / Videographer': 'camera-outline',
  'Brand promoter': 'megaphone-outline',
  'Event manager': 'briefcase-outline',
  'Emcee / Anchor': 'mic-outline',
};

export default function HirerHomeScreen({ navigation }) {
  const { user } = useAuth();
  const { data, loading, error, reload, refreshing, refresh } = useAsync(() => hirer.getBookings(), []);

  // Refresh the list when coming back after a booking
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [])
  );

  const upcoming = (data || []).filter((b) => b.status !== 'completed' && b.status !== 'cancelled').slice(0, 3);
  const firstName = (user?.name || '').split(' ')[0];

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Text style={font.small}>Hello 👋</Text>
      <Text style={[font.h1, { marginBottom: spacing.lg }]}>{firstName || 'Welcome'}</Text>

      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Need staff for your next event?</Text>
        <Text style={styles.heroSub}>Post a requirement, pick verified staff and pay upfront to lock your booking.</Text>
        <Button
          title="New requirement"
          icon="add-circle"
          variant="ghost"
          color={colors.primary}
          style={{ backgroundColor: '#fff', marginTop: spacing.lg }}
          onPress={() => navigation.navigate('NewRequirement')}
        />
      </View>

      <SectionTitle>Which role do you need?</SectionTitle>
      <View style={styles.grid}>
        {ROLES.map((r) => (
          <Pressable key={r} style={styles.roleTile} onPress={() => navigation.navigate('NewRequirement', { role: r })}>
            <View style={styles.roleIcon}>
              <Ionicons name={ROLE_ICONS[r]} size={20} color={colors.primary} />
            </View>
            <Text style={styles.roleText}>{r}</Text>
          </Pressable>
        ))}
      </View>

      <SectionTitle
        right={
          <Text style={{ color: colors.primary, fontWeight: '700' }} onPress={() => navigation.navigate('Bookings')}>
            View all
          </Text>
        }
      >
        Upcoming bookings
      </SectionTitle>

      {loading && !data ? (
        <Loading />
      ) : error ? (
        <ErrorState onRetry={reload} />
      ) : upcoming.length === 0 ? (
        <Card>
          <EmptyState
            icon="calendar-outline"
            title="No bookings yet"
            text="Post your first requirement to get started."
          />
        </Card>
      ) : (
        upcoming.map((b) => <BookingCard key={b.id} booking={b} onPress={() => navigation.navigate('BookingDetail', { id: b.id })} />)
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.primary, borderRadius: radius.lg, padding: spacing.xl },
  heroTitle: { color: '#fff', fontSize: 22, fontWeight: '800', lineHeight: 28 },
  heroSub: { color: '#DCE3FF', marginTop: 8, lineHeight: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  roleTile: {
    width: '48%',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  roleIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleText: { flex: 1, fontSize: 13, fontWeight: '600', color: colors.text },
});
