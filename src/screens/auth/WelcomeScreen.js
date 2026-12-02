import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../../components';
import { colors, radius, spacing } from '../../theme';

const POINTS = [
  { icon: 'shield-checkmark', text: 'Aadhaar-verified event staff' },
  { icon: 'flash', text: 'Book in minutes, pay upfront' },
  { icon: 'keypad', text: 'On-site tracking with entry/exit OTP' },
];

export default function WelcomeScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.top}>
        <View style={styles.logo}>
          <Image source={require('../../../assets/logo-mark.png')} style={styles.logoImg} resizeMode="contain" />
        </View>
        <Text style={styles.brand}>Zatrium</Text>
        <Text style={styles.h1}>Event staff,{'\n'}booked in minutes.</Text>
        <Text style={styles.sub}>For exhibitions, trade shows, conferences and brand activations in Delhi NCR and Mumbai.</Text>

        <View style={{ marginTop: spacing.xl, gap: spacing.md }}>
          {POINTS.map((p) => (
            <View key={p.text} style={styles.point}>
              <View style={styles.pointIcon}>
                <Ionicons name={p.icon} size={16} color={colors.primary} />
              </View>
              <Text style={styles.pointText}>{p.text}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.bottom}>
        <Button title="Hire Staff" icon="people" onPress={() => navigation.navigate('Signup', { role: 'hirer' })} style={{ backgroundColor: '#fff' }} variant="ghost" />
        <Button title="Join as Staff" icon="sparkles" onPress={() => navigation.navigate('Signup', { role: 'staff' })} variant="outline" color="#fff" style={styles.outlineLight} />
        <Text style={styles.login} onPress={() => navigation.navigate('Login', { role: 'hirer' })}>
          Already have an account? <Text style={{ fontWeight: '800', textDecorationLine: 'underline' }}>Sign in</Text>
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.primary, justifyContent: 'space-between' },
  top: { padding: spacing.xl, paddingTop: spacing.xxl },
  logo: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImg: { width: 36, height: 36 },
  brand: { color: '#fff', fontSize: 16, fontWeight: '700', marginTop: spacing.md, opacity: 0.9 },
  h1: { color: '#fff', fontSize: 38, fontWeight: '900', marginTop: spacing.xl, lineHeight: 44 },
  sub: { color: '#DCE3FF', fontSize: 15, marginTop: spacing.md, lineHeight: 22 },
  point: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  pointIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pointText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  bottom: { padding: spacing.xl, gap: spacing.md },
  outlineLight: { borderColor: '#fff' },
  login: { color: '#DCE3FF', textAlign: 'center', marginTop: spacing.sm, fontSize: 14 },
});
