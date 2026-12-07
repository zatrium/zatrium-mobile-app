import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../../../components';
import { FormCard } from '../../../components/ProfileBits';
import FormScreen from '../../../components/FormScreen';
import { useAuth } from '../../../context/AuthContext';
import { colors, font, spacing } from '../../../theme';
import { showAlert } from '../../../components/AppAlert';

// List of the languages the staff member has added. Each one is added / edited on the "Add a language" screen.
export default function EditLanguagesScreen({ navigation }) {
  const { user, updateProfile } = useAuth();
  const languages = user.languages || [];

  const remove = (name) =>
    showAlert('Remove language?', name, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () =>
          updateProfile({ languages: languages.filter((l) => l.name !== name) }).catch(() =>
            showAlert('Could not remove language')
          ),
      },
    ]);

  return (
    <FormScreen
      section="Profile"
      title="Languages"
      subtitle="Choose the languages you can speak and write and indicate your proficiency in each."
      navigation={navigation}
      onSave={async () => {}}
      saveLabel="Done"
      hideSkip
    >
      <FormCard title="Your languages" text={languages.length ? null : 'You have not added any language yet.'}>
        {languages.map((l, i) => (
          <View key={l.name} style={[styles.row, i > 0 && styles.rowBorder]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{l.name}</Text>
              <Text style={font.small}>{l.level}</Text>
            </View>
            <Pressable style={styles.iconBtn} hitSlop={8} onPress={() => navigation.navigate('AddLanguage', { editing: l.name })}>
              <Ionicons name="pencil" size={15} color={colors.navy} />
            </Pressable>
            <Pressable style={styles.iconBtn} hitSlop={8} onPress={() => remove(l.name)}>
              <Ionicons name="close" size={17} color={colors.navy} />
            </Pressable>
          </View>
        ))}

        <Button
          title="Add a language"
          icon="add"
          variant="outline"
          color={colors.navy}
          onPress={() => navigation.navigate('AddLanguage')}
          style={{ marginTop: languages.length ? spacing.lg : 0, borderColor: colors.navy, height: 44 }}
        />
      </FormCard>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  rowBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  name: { fontSize: 15, fontWeight: '700', color: colors.navy },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
