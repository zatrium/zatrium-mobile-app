import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar, Card, Header, Screen } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { showAlert } from '../../components/AppAlert';
import { colors, font, spacing } from '../../theme';

const ITEMS = [
  { icon: 'calendar-outline', label: 'Events', to: 'MyEvents' },
  { icon: 'card-outline', label: 'Payments', to: 'Payments' },
  { icon: 'notifications-outline', label: 'Notifications', to: 'Notifications' },
  { icon: 'headset-outline', label: 'Support', to: 'Support' },
  { icon: 'person-outline', label: 'My profile', to: 'HirerProfile' },
];

export default function MoreScreen({ navigation }) {
  const { user, logout } = useAuth();
  const confirmLogout = () =>
    showAlert('Log out?', 'You will be signed out.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: logout },
    ]);

  return (
    <Screen>
      <Header title="More" />
      <Card onPress={() => navigation.navigate('HirerProfile')}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Avatar name={user.name} size={52} />
          <View style={{ flex: 1 }}>
            <Text style={font.h3}>{user.name}</Text>
            <Text style={font.small}>{user.company || user.email || user.phone}</Text>
            <Text style={[font.small, { marginTop: 2 }]}>Zatrium ID {user.zatrium_id ?? user.id}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.muted} />
        </View>
      </Card>

      <View style={{ height: spacing.md }} />
      <Card>
        {ITEMS.map((it, i) => (
          <Pressable
            key={it.to}
            onPress={() => navigation.navigate(it.to)}
            style={[{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14 }, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}
          >
            <Ionicons name={it.icon} size={22} color={colors.primary} />
            <Text style={[font.body, { flex: 1, fontSize: 15, fontWeight: '600' }]}>{it.label}</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </Pressable>
        ))}
      </Card>

      <Pressable onPress={confirmLogout} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: spacing.lg }}>
        <Ionicons name="log-out-outline" size={20} color={colors.danger} />
        <Text style={{ color: colors.danger, fontWeight: '700' }}>Log out</Text>
      </Pressable>
    </Screen>
  );
}
