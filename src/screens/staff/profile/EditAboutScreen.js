import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../../../components';
import { FormCard } from '../../../components/ProfileBits';
import FormScreen from '../../../components/FormScreen';
import { useAuth } from '../../../context/AuthContext';
import { colors, font, radius, spacing } from '../../../theme';
import { showAlert } from '../../../components/AppAlert';

const MAX_BIO = 200;
const MAX_LINKS = 5;

// Accepts "instagram.com/me" or "https://…"; returns a clean https URL, or null if it doesn't look like a URL.
function cleanUrl(raw) {
  const v = raw.trim();
  if (!v) return '';
  const url = /^https?:\/\//i.test(v) ? v : `https://${v}`;
  return /^https?:\/\/[^\s/.]+\.[^\s]{2,}$/i.test(url) ? url : null;
}

export default function EditAboutScreen({ navigation }) {
  const { user, updateProfile } = useAuth();
  const [bio, setBio] = useState(user.bio || '');
  const [links, setLinks] = useState(user.links && user.links.length ? user.links : ['']);

  const setLink = (i, v) => setLinks((p) => p.map((x, j) => (j === i ? v : x)));
  const addLink = () => setLinks((p) => (p.length < MAX_LINKS ? [...p, ''] : p));
  // Removing the last remaining field just clears it
  const removeLink = (i) => setLinks((p) => (p.length === 1 ? [''] : p.filter((_, j) => j !== i)));

  const save = async () => {
    const cleaned = [];
    for (const raw of links) {
      const u = cleanUrl(raw);
      if (u === null) {
        showAlert('Check your links', `“${raw.trim()}” does not look like a valid URL.`);
        return false;
      }
      if (u) cleaned.push(u);
    }
    await updateProfile({ bio: bio.trim(), links: cleaned });
  };

  return (
    <FormScreen section="Your media gallery" title="More about me" subtitle="Add a short bio or links to tell hirers more about you." navigation={navigation} onSave={save}>
      <FormCard title="Short Bio" text="Write a short introduction about yourself, your experience, interests or skills">
        <TextInput
          value={bio}
          onChangeText={(v) => setBio(v.slice(0, MAX_BIO))}
          multiline
          placeholder="Write a few lines about yourself"
          placeholderTextColor="#94A3B8"
          style={styles.bio}
        />
        <View style={styles.counterRow}>
          <Text style={[font.small, { flex: 1, fontSize: 11 }]}>Maximum length: {MAX_BIO} characters, including spaces and punctuation.</Text>
          <Text style={[font.small, { fontSize: 11 }]}>
            {bio.length}/{MAX_BIO}
          </Text>
        </View>
      </FormCard>

      <FormCard title="Social Media & Website Links" text="Provide links to your existing social media and blogs etc.">
        {links.map((l, i) => (
          <View key={i} style={styles.linkRow}>
            <TextInput
              value={l}
              onChangeText={(v) => setLink(i, v)}
              placeholder="https://example.com/your-profile"
              placeholderTextColor="#94A3B8"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              style={styles.linkInput}
            />
            <Pressable onPress={() => removeLink(i)} hitSlop={8} style={styles.removeBtn}>
              <Ionicons name="close" size={18} color={colors.navy} />
            </Pressable>
          </View>
        ))}

        <View style={styles.counterRow}>
          <Text style={[font.small, { flex: 1, fontSize: 11 }]}>
            {links.length}/{MAX_LINKS} URL fields
          </Text>
          {links.length < MAX_LINKS ? (
            <Button
              title="Add Link"
              icon="add"
              variant="outline"
              color={colors.navy}
              onPress={addLink}
              style={{ height: 38, paddingHorizontal: 14, borderColor: '#D5E0EE', borderWidth: 1 }}
            />
          ) : null}
        </View>
      </FormCard>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  bio: {
    height: 130,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: '#D5E0EE',
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: 14,
    color: colors.text,
  },
  counterRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: spacing.sm },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: spacing.sm },
  linkInput: {
    flex: 1,
    height: 46,
    borderWidth: 1,
    borderColor: '#D5E0EE',
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    fontSize: 14,
    color: colors.text,
  },
  removeBtn: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center' },
});
