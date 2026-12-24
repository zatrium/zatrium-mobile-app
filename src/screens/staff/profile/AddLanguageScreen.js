import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Input } from '../../../components';
import { FieldLabel } from '../../../components/ProfileBits';
import FormScreen from '../../../components/FormScreen';
import { useAuth } from '../../../context/AuthContext';
import { LANGUAGES, LANGUAGE_LEVELS, LANGUAGE_USE_CASES } from '../../../config';
import { catalog } from '../../../api/services';
import { colors, font, radius, spacing } from '../../../theme';
import { showAlert } from '../../../components/AppAlert';

// "Add a language": search + pick one language, choose a level, save.
// Pass route.params.editing = 'Hindi' to edit an existing entry.
export default function AddLanguageScreen({ navigation, route }) {
  const { user, updateProfile } = useAuth();
  const editing = route.params?.editing;
  const existing = user.languages || [];
  const current = existing.find((l) => l.name === editing);

  const [query, setQuery] = useState('');
  const [language, setLanguage] = useState(editing || null);
  const [level, setLevel] = useState(current?.level || null);
  const [useCases, setUseCases] = useState(current?.use_cases || []);
  const [list, setList] = useState(LANGUAGES.map((n) => ({ name: n })));

  // Language list from the backend (falls back to the built-in list if it cannot be loaded)
  useEffect(() => {
    catalog.load().then((c) => { if (c.languages?.length) setList(c.languages); }).catch(() => {});
  }, []);

  // Hide languages already added (except the one being edited)
  const options = useMemo(() => {
    const taken = existing.map((l) => l.name).filter((n) => n !== editing);
    const q = query.trim().toLowerCase();
    return list.map((x) => x.name).filter((n) => !taken.includes(n) && (!q || n.toLowerCase().includes(q)));
  }, [query, list]);

  const save = async () => {
    if (!language) {
      showAlert('Pick a language');
      return false;
    }
    if (!level) {
      showAlert('Pick your level');
      return false;
    }
    const others = existing.filter((l) => l.name !== editing && l.name !== language);
    const code = list.find((x) => x.name === language)?.code || current?.code;
    await updateProfile({
      languages: [...others, { ...(current || {}), name: language, code, level, use_cases: useCases }],
    });
  };

  return (
    <FormScreen
      section="Profile"
      title={editing ? 'Edit language' : 'Add a language'}
      navigation={navigation}
      onSave={save}
      saveLabel="Save language"
      skipLabel="Cancel"
    >
      <FieldLabel>Language</FieldLabel>
      <Input value={query} onChangeText={setQuery} placeholder="Search" autoCapitalize="none" style={{ marginBottom: 0 }} />

      <View style={styles.listBox}>
        <ScrollView nestedScrollEnabled keyboardShouldPersistTaps="handled">
          {options.length === 0 ? (
            <Text style={[font.small, { padding: spacing.md }]}>No language found.</Text>
          ) : (
            options.map((n) => {
              const on = language === n;
              return (
                <Pressable key={n} onPress={() => setLanguage(n)} style={[styles.option, on && styles.optionOn]}>
                  <Text style={[styles.optionText, on && { fontWeight: '800' }]}>{n}</Text>
                  {on ? <Ionicons name="checkmark" size={18} color={colors.navy} /> : null}
                </Pressable>
              );
            })
          )}
        </ScrollView>
      </View>

      <View style={{ height: spacing.xl }} />
      <FieldLabel>Level</FieldLabel>
      {LANGUAGE_LEVELS.map((l) => {
        const on = level === l.key;
        return (
          <Pressable key={l.key} onPress={() => setLevel(l.key)} style={[styles.levelRow, on && styles.levelRowOn]}>
            <View style={[styles.radio, on && { borderColor: colors.navy }]}>{on ? <View style={styles.radioDot} /> : null}</View>
            <Text style={styles.levelText}>
              <Text style={{ fontWeight: '800' }}>{l.key}</Text> — {l.text}
            </Text>
          </Pressable>
        );
      })}

      <View style={{ height: spacing.lg }} />
      <FieldLabel>What can you do in this language? (optional)</FieldLabel>
      <View style={styles.chips}>
        {LANGUAGE_USE_CASES.map((u) => {
          const on = useCases.includes(u.key);
          return (
            <Pressable
              key={u.key}
              onPress={() => setUseCases(on ? useCases.filter((k) => k !== u.key) : [...useCases, u.key])}
              style={[styles.chip, on && styles.chipOn]}
            >
              <Text style={[styles.chipText, on && { color: '#fff' }]}>{u.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.sm },
  chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20, borderWidth: 1, borderColor: '#D5E0EE', backgroundColor: colors.card },
  chipOn: { backgroundColor: colors.navy, borderColor: colors.navy },
  chipText: { fontSize: 13, fontWeight: '700', color: colors.navy },
  listBox: {
    height: 200,
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: '#D5E0EE',
    borderRadius: radius.md,
    backgroundColor: colors.card,
    overflow: 'hidden',
  },
  option: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 12 },
  optionOn: { backgroundColor: colors.navyLight },
  optionText: { fontSize: 14, color: colors.navy },
  levelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#D5E0EE',
    backgroundColor: colors.card,
    marginBottom: 10,
  },
  levelRowOn: { borderColor: colors.navy, borderWidth: 1.5 },
  levelText: { flex: 1, fontSize: 13, color: colors.navy, lineHeight: 19 },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#C3D1E3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.navy },
});
