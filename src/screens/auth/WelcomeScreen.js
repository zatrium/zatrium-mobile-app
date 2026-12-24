import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../components';
import { colors, spacing } from '../../theme';

// Same wording as the website's first page (shorter where mobile space is tight)
const STEPS = [
  { title: 'Easy to Join', text: 'Create your profile and get started with a simple sign-up process.' },
  { title: 'Build your profile', text: 'Every event you complete adds to your profile and helps you get picked next time.' },
  { title: 'Check-in with Confidence', text: 'Simple OTP check-in and check-out keep your assignment records clear and transparent.' },
  { title: 'Get paid on time, every time', text: 'Complete your assignment, check out and receive your payout promptly.' },
];

export default function WelcomeScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.top} showsVerticalScrollIndicator={false}>
        <Image source={require('../../../assets/logo-full.png')} style={styles.logo} resizeMode="contain" />
        <Text style={styles.h1}>Turn every event into your next opportunity.</Text>
        <Text style={styles.sub}>
          Discover flexible work near you that matches your skills, availability and interests, and build your experience along the way.
        </Text>

        <View style={{ marginTop: spacing.xl, gap: spacing.lg }}>
          {STEPS.map((s, i) => (
            <View key={s.title} style={styles.step}>
              <View style={styles.num}>
                <Text style={styles.numText}>{i + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.stepTitle}>{s.title}</Text>
                <Text style={styles.stepText}>{s.text}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.bottom}>
        <Text style={styles.ask}>How will you use Zatrium?</Text>
        <Button title="Register as Staff" onPress={() => navigation.navigate('Signup', { role: 'staff' })} />
        <Button title="Register as a Hirer" variant="outline" onPress={() => navigation.navigate('Signup', { role: 'hirer' })} />
        <Text style={styles.login} onPress={() => navigation.navigate('Login', { role: 'staff' })}>
          I already have an account
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fff' },
  top: { padding: spacing.xl, paddingTop: spacing.xl },
  logo: { width: 190, height: 48 },
  h1: { color: colors.primary, fontSize: 30, fontWeight: '800', marginTop: spacing.xl, lineHeight: 36 },
  sub: { color: colors.muted, fontSize: 15, marginTop: spacing.md, lineHeight: 22 },
  step: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  num: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#FDECF3', alignItems: 'center', justifyContent: 'center' },
  numText: { color: '#D6246E', fontWeight: '800', fontSize: 13 },
  stepTitle: { color: colors.primary, fontSize: 15, fontWeight: '700' },
  stepText: { color: colors.muted, fontSize: 13, marginTop: 2, lineHeight: 19 },
  bottom: { padding: spacing.xl, paddingTop: spacing.md, gap: spacing.md, borderTopWidth: 1, borderTopColor: '#EEF1F6' },
  ask: { color: colors.primary, fontSize: 17, fontWeight: '800' },
  login: { color: colors.primary, textAlign: 'center', marginTop: spacing.xs, fontSize: 14, fontWeight: '700' },
});
