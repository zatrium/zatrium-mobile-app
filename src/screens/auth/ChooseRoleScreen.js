import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, Header, Screen } from '../../components';
import { colors, font, spacing } from '../../theme';

const OPTIONS = [
  { role: 'hirer', icon: 'people', title: 'Register as Hirer', text: 'Post requirements and book verified event staff.' },
  { role: 'staff', icon: 'sparkles', title: 'Register as Staff', text: 'Build your profile and find event work.' },
];

// "Create account" from the sign-in screen: the user picks Hirer or Staff first
export default function ChooseRoleScreen({ navigation }) {
  return (
    <Screen>
      <Header title="Create account" subtitle="How do you want to use Zatrium?" onBack={() => navigation.goBack()} />
      {OPTIONS.map((o) => (
        <Card key={o.role} onPress={() => navigation.navigate('Signup', { role: o.role })}>
          <View style={styles.row}>
            <View style={styles.icon}>
              <Ionicons name={o.icon} size={22} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={font.h3}>{o.title}</Text>
              <Text style={[font.small, { marginTop: 2 }]}>{o.text}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.muted} />
          </View>
        </Card>
      ))}
      <Text style={[font.small, styles.link]} onPress={() => navigation.navigate('Login')}>
        Already have an account? Sign in
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  icon: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  link: { textAlign: 'center', color: colors.primary, fontWeight: '700', marginTop: spacing.xl },
});
