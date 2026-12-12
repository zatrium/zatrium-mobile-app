import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, Screen } from '../../components';
import AuthImage from '../../components/AuthImage';
import ProfileMenu from '../../components/ProfileMenu';
import { useAuth } from '../../context/AuthContext';
import { initials } from '../../utils/format';
import { colors, radius, spacing } from '../../theme';

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

// Staff dashboard, same blocks as the website: greeting, "Needs attention", income numbers,
// monthly earnings and payout history. Earnings are N/A until the backend has job and payout data.
const STATS = ['Total jobs', 'Total income', 'Average income', 'Pending income'];

export default function DashboardScreen({ navigation }) {
  const { user, refreshProfile } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const identityVerified = user.identity_status === 'verified';
  const needsIdentity = !identityVerified;
  const needsPayout = !user.payout_set;

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshProfile();
    } catch (e) {
      // offline: keep the old data
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <Screen refreshing={refreshing} onRefresh={onRefresh}>
      <View style={styles.topBar}>
        <Image source={require('../../../assets/wordmark.png')} style={styles.wordmark} resizeMode="contain" />
        <Pressable onPress={() => setMenuOpen(true)} style={styles.menuAvatar}>
          {user.photo_url ? (
            <AuthImage
              uri={user.photo_url}
              style={styles.menuAvatarImg}
              placeholder={<Text style={styles.avatarText}>{initials(user.name)}</Text>}
            />
          ) : (
            <Text style={styles.avatarText}>{initials(user.name)}</Text>
          )}
        </Pressable>
      </View>

      <Text style={styles.h1}>
        {greeting()}, {user.name}
      </Text>
      <View style={{ flexDirection: 'row', marginTop: spacing.md }}>
        <Button title="Edit profile" variant="outline" color={colors.navy} onPress={() => navigation.navigate('Profile')} style={styles.editBtn} />
      </View>

      {needsIdentity || needsPayout ? (
        <View style={styles.attention}>
          <Text style={styles.attentionTitle}>Needs attention</Text>
          {needsIdentity ? (
            <View style={styles.attCard}>
              <Text style={styles.attCardTitle}>Identity verification</Text>
              <Text style={styles.attCardText}>Verify your identity with DigiLocker and a live selfie.</Text>
              <Button title="Verify identity" onPress={() => navigation.navigate('Identity')} style={styles.attBtn} />
            </View>
          ) : null}
          {needsPayout ? (
            <View style={styles.attCard}>
              <Text style={styles.attCardTitle}>Payout setup</Text>
              <Text style={styles.attCardText}>Add UPI or a bank account.</Text>
              <Button title="Add payout" onPress={() => navigation.navigate('Payout')} style={styles.attBtn} />
            </View>
          ) : null}
        </View>
      ) : null}

      <View style={styles.statGrid}>
        {STATS.map((s) => (
          <View key={s} style={styles.stat}>
            <Text style={styles.statLabel}>{s}</Text>
            <Text style={styles.statValue}>N/A</Text>
          </View>
        ))}
      </View>

      <View style={styles.panel}>
        <Text style={styles.panelTitle}>Monthly earnings</Text>
        <Text style={styles.panelValue}>N/A</Text>
      </View>
      <View style={styles.panel}>
        <Text style={styles.panelTitle}>Payout history</Text>
        <Text style={styles.panelValue}>N/A</Text>
      </View>

      <ProfileMenu visible={menuOpen} onClose={() => setMenuOpen(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.xl },
  wordmark: { width: 126, height: 20 },
  menuAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  menuAvatarImg: { width: 36, height: 36 },
  avatarText: { color: '#fff', fontWeight: '800', fontSize: 13 },
  h1: { fontSize: 26, fontWeight: '800', color: colors.navy, lineHeight: 32 },
  editBtn: { height: 40, borderColor: '#D5E0EE', borderWidth: 1, borderRadius: 10, paddingHorizontal: 18 },
  attention: { marginTop: spacing.xl, padding: spacing.lg, borderRadius: 20, backgroundColor: '#FDF6EC', borderWidth: 1, borderColor: '#F3DFA8', gap: spacing.md },
  attentionTitle: { fontSize: 15, fontWeight: '800', color: colors.navy },
  attCard: { backgroundColor: '#FFFAF2', borderRadius: 16, borderWidth: 1, borderColor: '#F3DFA8', padding: spacing.lg },
  attCardTitle: { fontSize: 15, fontWeight: '800', color: colors.navy },
  attCardText: { fontSize: 13, color: colors.muted, marginTop: 6, lineHeight: 19 },
  attBtn: { height: 40, borderRadius: 10, backgroundColor: colors.navy, alignSelf: 'flex-start', paddingHorizontal: 18, marginTop: spacing.md },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginTop: spacing.xl },
  stat: { width: '47.8%', backgroundColor: '#fff', borderRadius: 18, borderWidth: 1, borderColor: '#D5E0EE', padding: spacing.lg },
  statLabel: { fontSize: 12.5, color: colors.muted },
  statValue: { fontSize: 22, fontWeight: '800', color: colors.navy, marginTop: 8 },
  panel: { backgroundColor: '#fff', borderRadius: 20, borderWidth: 1, borderColor: '#D5E0EE', padding: spacing.lg, marginTop: spacing.md },
  panelTitle: { fontSize: 15, fontWeight: '800', color: colors.navy },
  panelValue: { fontSize: 20, fontWeight: '800', color: colors.navy, marginTop: spacing.md },
});
