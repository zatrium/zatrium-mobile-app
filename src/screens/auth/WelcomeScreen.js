import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../../components';
import { colors, spacing } from '../../theme';

const POINTS = [
  { icon: 'shield-checkmark', text: 'Aadhaar-verified event staff' },
  { icon: 'flash', text: 'Book in minutes, pay upfront' },
  { icon: 'keypad', text: 'On-site tracking with entry/exit OTP' },
];

// First screen: website wordmark, same blue as the rest of the app, same button text as the website
export default function WelcomeScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.top}>
        <Image source={require('../../../assets/wordmark.jpg')} style={styles.wordmark} resizeMode="contain" />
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
        <Button title="Register as Hirer" icon="people" onPress={() => navigation.navigate('Signup', { role: 'hirer' })} />
        <Button title="Register as Staff" icon="sparkles" variant="outline" onPress={() => navigation.navigate('Signup', { role: 'staff' })} />
        <Text style={styles.login} onPress={() => navigation.navigate('Login', { role: 'hirer' })}>
          Already have an account? <Text style={{ fontWeight: '800', color: colors.primary }}>Sign in</Text>
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fff', justifyContent: 'space-between' },
  top: { padding: spacing.xl, paddingTop: spacing.xxl },
  wordmark: { width: 190, height: 54, marginLeft: -4 },
  h1: { color: colors.primary, fontSize: 38, fontWeight: '900', marginTop: spacing.xl, lineHeight: 44 },
  sub: { color: colors.muted, fontSize: 15, marginTop: spacing.md, lineHeight: 22 },
  point: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  pointIcon: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  pointText: { color: colors.text, fontSize: 14, fontWeight: '600' },
  bottom: { padding: spacing.xl, gap: spacing.md },
  login: { color: colors.muted, textAlign: 'center', marginTop: spacing.sm, fontSize: 14 },
});
