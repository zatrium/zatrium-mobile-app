import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../components';
import { ActionCard, Group, ProgressBar } from '../../components/ProfileBits';
import AuthImage from '../../components/AuthImage';
import ProfileMenu from '../../components/ProfileMenu';
import { useAuth } from '../../context/AuthContext';
import { completion } from '../../utils/profile';
import { initials } from '../../utils/format';
import { colors, radius, spacing } from '../../theme';
import { showAlert } from '../../components/AppAlert';

// Summary row below the profile card: label + (+/edit) button + value
function SummaryRow({ label, value, empty, onPress }) {
  const filled = !!value;
  return (
    <View style={styles.sumRow}>
      <View style={{ flex: 1 }}>
        <Text style={styles.sumLabel}>{label}</Text>
        <Text style={[styles.sumValue, !filled && { color: colors.muted }]} numberOfLines={2}>
          {filled ? value : empty}
        </Text>
      </View>
      <Pressable onPress={onPress} style={styles.roundBtn} hitSlop={8}>
        <Ionicons name={filled ? 'pencil' : 'add'} size={filled ? 14 : 18} color={colors.navy} />
      </Pressable>
    </View>
  );
}

export default function ProfileSetupScreen({ navigation }) {
  const { user, refreshProfile } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const { score, done } = completion(user);
  const identityVerified = user.identity_status === 'verified';
  const go = (name) => () => navigation.navigate(name);

  // Pick up changes made on the other screens / the server (photo, KYC status, ...) when this tab is shown
  useFocusEffect(
    useCallback(() => {
      refreshProfile().catch(() => {});
    }, [refreshProfile])
  );

  // Payout details need a verified identity: if KYC is pending, say so and open the KYC screen
  const openPayout = () => {
    if (identityVerified) {
      navigation.navigate('Payout');
      return;
    }
    showAlert('Complete KYC first', 'Your KYC is pending. Please complete identity verification before adding payout details.', [
      { text: 'Not now', style: 'cancel' },
      { text: 'Go to KYC', onPress: () => navigation.navigate('Identity') },
    ]);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshProfile();
    } catch (e) {
      // offline: keep showing the old data
    } finally {
      setRefreshing(false);
    }
  };

  const warnIdentity = () =>
    showAlert('Identity not verified', 'Verify your identity with DigiLocker and a live selfie to get more bookings.', [
      { text: 'Later', style: 'cancel' },
      { text: 'Verify now', onPress: go('Identity') },
    ]);

  const identityInProgress = user.identity_status === 'in_review';
  const identityStatus = identityVerified ? 'done' : identityInProgress ? 'progress' : 'recommended';
  const videoStatus = user.intro_video_status === 'approved' ? 'done' : user.intro_video_status === 'in_review' ? 'review' : 'todo';
  const diaryCount = (user.job_diary || []).length;

  return (
    <Screen refreshing={refreshing} onRefresh={onRefresh}>
            <View style={styles.topBar}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Image source={require('../../../assets/wordmark.jpg')} style={styles.wordmark} resizeMode="contain" />
        </View>
        <Pressable onPress={() => setMenuOpen(true)} style={styles.menuAvatar}>
          {user.photo_url ? (
            <AuthImage
              uri={user.photo_url}
              style={styles.menuAvatarImg}
              placeholder={<Text style={{ color: '#fff', fontWeight: '800', fontSize: 13 }}>{initials(user.name)}</Text>}
            />
          ) : (
            <Text style={{ color: '#fff', fontWeight: '800', fontSize: 13 }}>{initials(user.name)}</Text>
          )}
        </Pressable>
      </View>

            <View style={styles.card}>
        <View style={styles.cardTop}>
          <Pressable style={styles.fab} onPress={go('EditName')} hitSlop={8}>
            <Ionicons name="pencil" size={14} color={colors.navy} />
          </Pressable>

          <Pressable onPress={go('ProfilePhoto')}>
            <View style={styles.avatarRing}>
              {user.photo_url ? (
                <AuthImage
                  uri={user.photo_url}
                  fallbackUri={user.photo_local}
                  style={styles.avatarImg}
                  placeholder={<Text style={styles.avatarLetter}>{(user.name || '?').trim()[0]?.toUpperCase()}</Text>}
                />
              ) : (
                <Text style={styles.avatarLetter}>{(user.name || '?').trim()[0]?.toUpperCase()}</Text>
              )}
            </View>
            <View style={styles.avatarEdit}>
              <Ionicons name="pencil" size={13} color={colors.navy} />
            </View>
          </Pressable>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: spacing.md }}>
            <Text style={styles.name}>{user.name}</Text>
            {!identityVerified ? (
              <Pressable onPress={warnIdentity} style={styles.warn} hitSlop={8}>
                <Ionicons name="warning-outline" size={15} color={colors.navy} />
              </Pressable>
            ) : (
              <Ionicons name="shield-checkmark" size={20} color="#4ADE80" />
            )}
          </View>
        </View>

        <View style={{ padding: spacing.lg }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
            <Text style={styles.ready}>{score}% ready</Text>
            <Text style={styles.ready}>{score}/100</Text>
          </View>
          <ProgressBar value={score} />

          <View style={styles.sumDivider} />
          <SummaryRow
            label="Profile is visible in"
            value={(user.work_locations || []).join(', ')}
            empty="Add work location"
            onPress={go('EditLocations')}
          />
          <SummaryRow
            label="Roles you are open for working"
            value={(user.roles || []).join(', ')}
            empty="Add a role"
            onPress={go('EditRoles')}
          />
          <SummaryRow
            label="Languages that you know"
            value={(user.languages || []).map((l) => l.name).join(', ')}
            empty="Add languages"
            onPress={go('EditLanguages')}
          />
          <View style={styles.sumDivider} />
          <SummaryRow
            label="More about me"
            value={user.bio}
            empty="Add a short bio or links to tell hirers more about you."
            onPress={go('EditAbout')}
          />
        </View>
      </View>

            <Group title="Identity" subtitle="DigiLocker and a live selfie.">
        <ActionCard
          highlight={identityStatus !== 'done'}
          title="Identity verification"
          text={identityInProgress ? 'Identity check is in progress' : 'DigiLocker and a live selfie.'}
          status={identityStatus}
          onPress={go('Identity')}
        />
      </Group>

      <Group title="Email & payout" subtitle="Confirm email and add payout — both add weight, like identity check.">
        <ActionCard
          title="Email verification"
          text="Confirm the email from signup. Adds profile weight."
          status={done.email ? 'done' : 'todo'}
          onPress={() => showAlert('Email verification', done.email ? 'Your email is verified.' : 'Check your inbox for the verification link we sent at signup.')}
        />
        <ActionCard
          highlight={!done.payout}
          title="Payout details"
          text={user.payout_summary || 'UPI or bank account so we can pay you later.'}
          status={done.payout ? 'done' : 'recommended'}
          onPress={openPayout}
        />
      </Group>

      <Group title="Your media gallery" subtitle="Upload your photos and videos. This will be visible to hirers">
        <ActionCard
          title="Your profile photo"
          text="Hirers see this photo on the search cards before they open your detailed profile."
          status={done.photo ? 'done' : 'todo'}
          onPress={go('ProfilePhoto')}
        />
        <ActionCard title="Your introduction video" text="A short video about yourself" status={videoStatus} onPress={go('IntroVideo')} />
        <ActionCard
          title="Job diary"
          text="Additional photos showcasing your job experience"
          status={diaryCount > 0 ? 'done' : 'optional'}
          onPress={go('JobDiary')}
        />
      </Group>

      <Group title="More about me" subtitle="Share a short bio and links to your social media or website.">
        <ActionCard title="More about me" text="Add a short bio or links to tell hirers more about you." status={done.bio ? 'done' : 'optional'} onPress={go('EditAbout')} />
      </Group>

      <Group title="What you do" subtitle="Roles you can take, and the events you fit.">
        <ActionCard
          title="Roles & events"
          text="Pick the roles you take, plus event types."
          status={done.roles ? 'done' : 'todo'}
          onPress={go('EditRoles')}
        />
        <ActionCard
          title="Location preference"
          text="Cities where you are open to work for"
          status={done.locations ? 'done' : 'todo'}
          onPress={go('EditLocations')}
        />
      </Group>

      <Group title="Languages" subtitle="Choose the languages you can speak and write and indicate your proficiency in each.">
        <ActionCard
          title="Language list"
          text="Add languages with level, then pair them."
          status={done.languages ? 'done' : 'todo'}
          onPress={go('EditLanguages')}
        />
      </Group>

      <Group title="Availability" subtitle="Set your rules for availability">
        <ActionCard
          title="Work mode"
          text="Choose whether you are open to accepting new orders."
          status={done.workmode ? 'done' : 'optional'}
          onPress={go('EditWorkMode')}
        />
        <ActionCard
          title="Availability calendar"
          text="Mark your weekly off or other dates when you are not available for work. You will not get new booking requests for your off days. If you do not set your rules all future days are “open”"
          status={done.calendar ? 'done' : 'optional'}
          onPress={go('EditAvailability')}
        />
      </Group>
      <ProfileMenu visible={menuOpen} onClose={() => setMenuOpen(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.lg },
  brandLogo: { width: 30, height: 30 },
  brandText: { fontSize: 15, fontWeight: '800', letterSpacing: 1.5, color: colors.navy },
  wordmark: { width: 112, height: 32 },
  menuAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  menuAvatarImg: { width: 36, height: 36 },

  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginBottom: spacing.lg,
  },
  cardTop: { backgroundColor: colors.navy, alignItems: 'center', paddingTop: spacing.xl, paddingBottom: spacing.xl },
  fab: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  avatarRing: {
    width: 104,
    height: 104,
    borderRadius: 52,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.85)',
    backgroundColor: '#2A5F95',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImg: { width: 104, height: 104 },
  avatarLetter: { color: '#fff', fontSize: 40, fontWeight: '800' },
  avatarEdit: {
    position: 'absolute',
    right: 0,
    bottom: 4,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { color: '#fff', fontSize: 18, fontWeight: '800' },
  warn: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.amber, alignItems: 'center', justifyContent: 'center' },

  ready: { color: colors.navy, fontWeight: '700', fontSize: 13 },
  sumDivider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.md },
  sumRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: spacing.md },
  sumLabel: { fontSize: 12, color: colors.navy, fontWeight: '600' },
  sumValue: { fontSize: 14, color: colors.text, marginTop: 3, lineHeight: 20 },
  roundBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
