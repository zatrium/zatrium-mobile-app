import React, { useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, Header, Screen, SectionTitle } from '../../components';
import { FAQS, SUPPORT } from '../../config';
import { colors, font, spacing } from '../../theme';

function Contact({ icon, label, value, onPress }) {
  return (
    <Pressable onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}>
      <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={20} color={colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={font.small}>{label}</Text>
        <Text style={[font.body, { fontWeight: '700', color: onPress ? colors.primary : colors.text }]}>{value}</Text>
      </View>
      {onPress ? <Ionicons name="chevron-forward" size={18} color={colors.muted} /> : null}
    </Pressable>
  );
}

export default function SupportScreen({ navigation }) {
  const [open, setOpen] = useState(0);
  return (
    <Screen>
      <Header title="Support" subtitle="We are here to help" onBack={() => navigation.goBack()} />

      <Card>
        <Contact icon="call-outline" label="Support number" value={SUPPORT.phone} onPress={() => Linking.openURL(`tel:${SUPPORT.phone.replace(/\s/g, '')}`)} />
        <View style={{ height: 1, backgroundColor: colors.border }} />
        <Contact icon="mail-outline" label="Email" value={SUPPORT.email} onPress={() => Linking.openURL(`mailto:${SUPPORT.email}`)} />
        <View style={{ height: 1, backgroundColor: colors.border }} />
        <Contact icon="time-outline" label="Support hours" value={SUPPORT.hours} />
      </Card>

      <SectionTitle>Frequently asked questions</SectionTitle>
      {FAQS.map((f, i) => {
        const on = open === i;
        return (
          <Card key={f.q} onPress={() => setOpen(on ? -1 : i)}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={[font.h3, { flex: 1, fontSize: 15 }]}>{f.q}</Text>
              <Ionicons name={on ? 'chevron-up' : 'chevron-down'} size={18} color={colors.muted} />
            </View>
            {on ? <Text style={[font.body, { marginTop: spacing.sm, color: colors.muted, lineHeight: 20 }]}>{f.a}</Text> : null}
          </Card>
        );
      })}
    </Screen>
  );
}
