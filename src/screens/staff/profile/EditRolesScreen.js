import React, { useMemo, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { Chip, Input } from '../../../components';
import { FieldLabel, FormCard } from '../../../components/ProfileBits';
import FormScreen from '../../../components/FormScreen';
import { useAuth } from '../../../context/AuthContext';
import { ROLE_CATEGORIES } from '../../../config';
import { colors, font, spacing } from '../../../theme';

const toggle = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

export default function EditRolesScreen({ navigation }) {
  const { user, updateProfile } = useAuth();
  const [roles, setRoles] = useState(user.roles || []);
  const [query, setQuery] = useState('');

  // Search by role name or by category name; hide categories with no match
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ROLE_CATEGORIES;
    return ROLE_CATEGORIES.map((c) => {
      const catMatch = c.title.toLowerCase().includes(q);
      return { ...c, roles: catMatch ? c.roles : c.roles.filter((r) => r.toLowerCase().includes(q)) };
    }).filter((c) => c.roles.length > 0);
  }, [query]);

  const save = async () => {
    if (roles.length === 0) {
      Alert.alert('Pick at least one role');
      return false;
    }
    await updateProfile({ roles });
  };

  return (
    <FormScreen
      section="What you do"
      title="What do you do on site?"
      subtitle="Pick every role you can take. Search by name or keyword."
      navigation={navigation}
      onSave={save}
    >
      <FormCard title="Roles" text="Pick every role you can take. Search by name or keyword.">
        <FieldLabel>Search roles</FieldLabel>
        <Input value={query} onChangeText={setQuery} placeholder="Try chef, violin, photographer" autoCapitalize="none" />

        {visible.length === 0 ? (
          <Text style={[font.small, { marginTop: spacing.sm }]}>No roles match “{query.trim()}”.</Text>
        ) : (
          visible.map((cat) => (
            <View key={cat.title} style={{ marginTop: spacing.md }}>
              <Text style={{ fontSize: 14, fontWeight: '700', color: colors.navy }}>{cat.title}</Text>
              {cat.text ? <Text style={[font.small, { marginTop: 2, marginBottom: 8 }]}>{cat.text}</Text> : <View style={{ height: 8 }} />}
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {cat.roles.map((r) => (
                  <Chip key={r} navy label={r} selected={roles.includes(r)} onPress={() => setRoles((p) => toggle(p, r))} />
                ))}
              </View>
            </View>
          ))
        )}
      </FormCard>

      {roles.length > 0 ? <Text style={[font.small, { marginTop: -spacing.sm }]}>{roles.length} selected</Text> : null}
    </FormScreen>
  );
}
