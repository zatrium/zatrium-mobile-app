import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { FormCard } from '../../../components/ProfileBits';
import FormScreen from '../../../components/FormScreen';
import { useAuth } from '../../../context/AuthContext';
import { staff } from '../../../api/services';
import { errorMessage } from '../../../api/client';
import { MEDIA_LIMITS } from '../../../config';
import { colors, font, spacing } from '../../../theme';

const { diaryMax, diaryMaxMB } = MEDIA_LIMITS;
const OK_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function mimeOf(asset) {
  if (asset.mimeType) return asset.mimeType.toLowerCase();
  const ext = (asset.uri.split('?')[0].split('.').pop() || '').toLowerCase();
  return { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }[ext] || '';
}

// Job diary: up to 10 photos (JPG / PNG / WebP, 5 MB each) showing past work.
// Photos are uploaded as soon as they are picked, so this screen has no Save bar.
export default function JobDiaryScreen({ navigation }) {
  const { user, patchLocal } = useAuth();
  const { width } = useWindowDimensions();
  const photos = user.job_diary || [];
  const [busy, setBusy] = useState(false);

  // screen padding 16×2 + card padding 16×2 + card border 2 + two gaps of 10
  const tile = Math.floor((width - 32 - 32 - 2 - 20) / 3);

  const add = async () => {
    const left = diaryMax - photos.length;
    if (left <= 0) return;
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        selectionLimit: left,
        quality: 0.8,
      });
      if (res.canceled) return;

      setBusy(true);
      const problems = new Set();
      let next = [...photos];
      for (const a of res.assets.slice(0, left)) {
        const mime = mimeOf(a);
        if (!OK_TYPES.includes(mime)) {
          problems.add('Only JPG, PNG or WebP photos can be added.');
          continue;
        }
        if (a.fileSize && a.fileSize > diaryMaxMB * 1024 * 1024) {
          problems.add(`Each photo must be ${diaryMaxMB} MB or smaller.`);
          continue;
        }
        try {
          const saved = await staff.addDiaryPhoto(a.uri, mime);
          next = [...next, saved];
          patchLocal({ job_diary: next });
        } catch (err) {
          problems.add(errorMessage(err));
        }
      }
      if (problems.size) Alert.alert('Some photos were not added', [...problems].join('\n'));
    } catch (err) {
      Alert.alert('Could not open your gallery', errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = (photo) =>
    Alert.alert('Remove this photo?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await staff.removeDiaryPhoto(photo.id);
            patchLocal({ job_diary: photos.filter((p) => p.id !== photo.id) });
          } catch (err) {
            Alert.alert('Could not remove the photo', errorMessage(err));
          }
        },
      },
    ]);

  return (
    <FormScreen
      section="Your media gallery"
      title="Job diary"
      subtitle="Additional photos showcasing your job experience"
      navigation={navigation}
      onSave={async () => {}}
      hideFooter
    >
      <FormCard>
        <Text style={[font.small, { lineHeight: 19 }]}>
          JPG, PNG, or WebP. Maximum {diaryMaxMB} MB per photo. Up to {diaryMax} photos.
        </Text>
        <Text style={[font.small, { marginTop: spacing.md }]}>
          {photos.length === 0 ? 'No job diary photos yet.' : `${photos.length} of ${diaryMax} photos`}
        </Text>

        <View style={styles.grid}>
          {photos.map((p) => (
            <View key={p.id} style={{ width: tile, height: tile }}>
              <Image source={{ uri: p.url }} style={[styles.photo, { width: tile, height: tile }]} />
              <Pressable style={styles.removeBtn} onPress={() => remove(p)} hitSlop={6}>
                <Ionicons name="close" size={14} color={colors.navy} />
              </Pressable>
            </View>
          ))}

          {photos.length < diaryMax ? (
            <Pressable onPress={add} disabled={busy} style={[styles.addTile, { width: tile, height: tile }]}>
              {busy ? <ActivityIndicator color={colors.navy} /> : <Ionicons name="add" size={30} color={colors.navy} />}
            </Pressable>
          ) : null}
        </View>
      </FormCard>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: spacing.lg },
  photo: { borderRadius: 14, backgroundColor: '#F1F5F9' },
  removeBtn: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addTile: {
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#A9BBD0',
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
