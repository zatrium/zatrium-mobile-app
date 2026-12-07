import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Avatar, Button, Card, Chip, Header, Input, Screen, SectionTitle, VerifiedTag } from '../components';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../api/client';
import { CITIES, ROLES } from '../config';
import { colors, font, spacing } from '../theme';
import { showAlert } from '../components/AppAlert';

const AVAILABILITY = ['Weekdays', 'Weekends', 'Any day'];

export default function ProfileScreen() {
  const { user, logout, updateProfile } = useAuth();
  const isStaff = user.role === 'staff';

  const [name, setName] = useState(user.name);
  const [city, setCity] = useState(user.city || CITIES[0]);
  const [company, setCompany] = useState(user.company || '');
  const [gstin, setGstin] = useState(user.gstin || '');
  const [roles, setRoles] = useState(user.roles || []);
  const [availability, setAvailability] = useState(user.availability || '');
  const [saving, setSaving] = useState(false);

  const toggleRole = (r) => setRoles((prev) => (prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r]));

  const save = async () => {
    if (name.trim().length < 2) return showAlert('Enter your name');
    if (!isStaff && gstin && !/^[0-9A-Z]{15}$/.test(gstin.toUpperCase())) {
      return showAlert('Invalid GSTIN', 'Enter a 15-character GSTIN.');
    }
    setSaving(true);
    try {
      await updateProfile(
        isStaff
          ? { name: name.trim(), city, roles, availability }
          : { name: name.trim(), city, company: company.trim(), gstin: gstin.toUpperCase() }
      );
      showAlert('Profile saved ✅');
    } catch (err) {
      showAlert('Could not save', errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const confirmLogout = () =>
    showAlert('Logout?', 'You will be signed out.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);

  return (
    <Screen>
      <Header title="Profile" />

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Avatar name={user.name} size={60} />
          <View style={{ flex: 1 }}>
            <Text style={font.h2}>{user.name}</Text>
            <Text style={font.small}>{user.phone || user.email}</Text>
            <View style={{ marginTop: 4 }}>
              {isStaff ? (
                user.aadhaar_verified ? (
                  <VerifiedTag />
                ) : (
                  <Text style={{ fontSize: 11, fontWeight: '700', color: colors.warn }}>Identity verification pending</Text>
                )
              ) : (
                <Text style={[font.small, { fontWeight: '700', color: colors.primary }]}>Hirer</Text>
              )}
            </View>
          </View>
        </View>
      </Card>

      <SectionTitle>Details</SectionTitle>
      <Input label="Name" value={name} onChangeText={setName} />

      <Text style={[font.body, { fontWeight: '600', marginBottom: 8 }]}>City</Text>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: spacing.lg }}>
        {CITIES.map((c) => (
          <Chip key={c} label={c} selected={city === c} onPress={() => setCity(c)} />
        ))}
      </View>

      {isStaff ? (
        <>
          <Text style={[font.body, { fontWeight: '600', marginBottom: 8 }]}>Event work you prefer</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.lg }}>
            {ROLES.map((r) => (
              <Chip key={r} label={r} selected={roles.includes(r)} onPress={() => toggleRole(r)} />
            ))}
          </View>

          <Text style={[font.body, { fontWeight: '600', marginBottom: 8 }]}>Availability</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: spacing.lg }}>
            {AVAILABILITY.map((a) => (
              <Chip key={a} label={a} selected={availability === a} onPress={() => setAvailability(a)} />
            ))}
          </View>
        </>
      ) : (
        <>
          <Input label="Company / Brand" value={company} onChangeText={setCompany} />
          <Input label="GSTIN (for invoices)" value={gstin} onChangeText={setGstin} autoCapitalize="characters" maxLength={15} placeholder="22AAAAA0000A1Z5" />
        </>
      )}

      <Button title="Save changes" onPress={save} loading={saving} />
      <Button title="Logout" variant="danger" icon="log-out-outline" onPress={confirmLogout} style={{ marginTop: spacing.md }} />
    </Screen>
  );
}
