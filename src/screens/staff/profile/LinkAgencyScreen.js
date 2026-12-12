import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Input } from '../../../components';
import { FieldLabel, FormCard } from '../../../components/ProfileBits';
import FormScreen from '../../../components/FormScreen';
import { useAuth } from '../../../context/AuthContext';
import { agency } from '../../../api/services';
import { errorMessage } from '../../../api/client';
import { colors, font, radius, spacing } from '../../../theme';
import { showAlert } from '../../../components/AppAlert';

// Link Agency Partner: search by agency name or referral code, select the agency, link it.
export default function LinkAgencyScreen({ navigation }) {
  const { user, patchLocal } = useAuth();
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const linked = user.agency;

  // search while typing (waits a moment after the last key)
  useEffect(() => {
    if (q.trim().length < 2) {
      setResults([]);
      return undefined;
    }
    let alive = true;
    setSearching(true);
    const t = setTimeout(async () => {
      try {
        const r = await agency.search(q);
        if (alive) setResults(r);
      } catch (err) {
        if (alive) showAlert('Could not search agencies', errorMessage(err));
      } finally {
        if (alive) setSearching(false);
      }
    }, 350);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [q]);

  const link = async () => {
    setSaving(true);
    try {
      const a = await agency.link(user.id, selected);
      patchLocal({ agency: a });
      setSelected(null);
      setQ('');
      setResults([]);
      showAlert('Agency linked', `${a.name} is now your agency partner.`, undefined, { tone: 'success' });
    } catch (err) {
      showAlert('Could not link the agency', errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormScreen
      section="Other settings"
      title="Link Agency Partner"
      subtitle="Search by agency name or referral code, then select your agency."
      navigation={navigation}
      hideFooter
    >
      {linked ? (
        <FormCard>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Ionicons name="business" size={24} color={colors.navy} />
            <View style={{ flex: 1 }}>
              <Text style={styles.linkedLabel}>Linked agency</Text>
              <Text style={styles.name}>{linked.name}</Text>
              <Text style={font.small}>Code {linked.code}</Text>
            </View>
          </View>
        </FormCard>
      ) : null}

      <FieldLabel>Agency name or code</FieldLabel>
      <Input
        value={q}
        onChangeText={(v) => {
          setQ(v);
          setSelected(null);
        }}
        placeholder="Search agency name or code"
        autoCapitalize="none"
        style={{ borderRadius: 999 }}
      />

      {searching ? <ActivityIndicator color={colors.navy} style={{ marginVertical: spacing.md }} /> : null}

      {!searching && q.trim().length >= 2 && results.length === 0 ? (
        <Text style={[font.small, { marginTop: spacing.sm }]}>No agency found. Check the name or referral code.</Text>
      ) : null}

      {results.map((a) => {
        const on = selected?.id === a.id;
        return (
          <Pressable key={a.id} onPress={() => setSelected(a)} style={[styles.row, on && styles.rowOn]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{a.name}</Text>
              <Text style={font.small}>
                Code {a.code}
                {a.city ? ` · ${a.city}` : ''}
              </Text>
            </View>
            <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={22} color={colors.navy} />
          </Pressable>
        );
      })}

      {selected ? (
        <Button
          title={linked && linked.id === selected.id ? 'Already linked' : 'Link this agency'}
          onPress={link}
          loading={saving}
          disabled={linked && linked.id === selected.id}
          style={{ marginTop: spacing.lg, backgroundColor: colors.navy }}
        />
      ) : null}
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  linkedLabel: { fontSize: 11, fontWeight: '800', letterSpacing: 0.6, color: colors.muted },
  name: { fontSize: 15, fontWeight: '800', color: colors.navy },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    marginTop: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#D5E0EE',
    backgroundColor: '#fff',
  },
  rowOn: { borderColor: colors.navy, backgroundColor: '#F4F9FF' },
});
