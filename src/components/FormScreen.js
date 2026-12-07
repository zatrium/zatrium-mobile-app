import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Screen } from './index';
import StickyFooter from './StickyFooter';
import { errorMessage } from '../api/client';
import { colors, spacing } from '../theme';
import { showAlert } from './AppAlert';

// Shared layout for the profile edit screens: back link, section label, title, subtitle,
// content cards and a pinned Skip / Save bar.
// onSave() is async; returning false (validation failed) keeps the screen open.
// hideFooter removes the bar (screens that save as you go). saveDisabled greys out Save.
export default function FormScreen({
  title,
  subtitle,
  section,
  navigation,
  onSave,
  saveLabel = 'Save',
  skipLabel = 'Skip',
  hideSkip = false,
  hideFooter = false,
  saveDisabled = false,
  errorTitle = 'Could not save',
  backLabel = 'Back to profile',
  children,
}) {
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const ok = await onSave();
      if (ok !== false) navigation.goBack();
    } catch (err) {
      showAlert(errorTitle, errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const footer = hideFooter ? undefined : (
    <StickyFooter>
      <View style={styles.footerRow}>
        {hideSkip ? null : (
          <Pressable onPress={() => navigation.goBack()} style={styles.skip} hitSlop={8}>
            <Text style={styles.skipText}>{skipLabel}</Text>
          </Pressable>
        )}
        <Button
          title={saveLabel}
          onPress={handleSave}
          loading={saving}
          disabled={saveDisabled}
          style={{ flex: hideSkip ? 1 : 2, backgroundColor: colors.navy, borderRadius: 10 }}
        />
      </View>
    </StickyFooter>
  );

  return (
    <Screen footer={footer}>
      <View style={styles.topRow}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10} style={styles.back}>
          <Ionicons name="arrow-back" size={16} color={colors.navy} />
          <Text style={styles.backText}>{backLabel}</Text>
        </Pressable>
        {section ? <Text style={styles.section}>{section.toUpperCase()}</Text> : null}
      </View>

      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}

      <View style={{ marginTop: spacing.lg }}>{children}</View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.xl },
  back: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  backText: { color: colors.navy, fontSize: 13, fontWeight: '600' },
  section: { color: colors.muted, fontSize: 11, letterSpacing: 1.6, fontWeight: '600' },
  title: { color: colors.navy, fontSize: 28, fontWeight: '800', lineHeight: 34 },
  subtitle: { color: colors.muted, fontSize: 14, marginTop: 6, lineHeight: 20 },
  footerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  skip: { flex: 1, height: 50, alignItems: 'center', justifyContent: 'center' },
  skipText: { color: colors.navy, fontSize: 14, fontWeight: '700' },
});
