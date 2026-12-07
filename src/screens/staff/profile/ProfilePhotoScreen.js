import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../../../components';
import AuthImage from '../../../components/AuthImage';
import { FormCard } from '../../../components/ProfileBits';
import FormScreen from '../../../components/FormScreen';
import { useAuth } from '../../../context/AuthContext';
import { staff } from '../../../api/services';
import { errorMessage } from '../../../api/client';
import { colors, font, spacing } from '../../../theme';
import { showAlert } from '../../../components/AppAlert';

export default function ProfilePhotoScreen({ navigation }) {
  const { user, patchLocal } = useAuth();
  const [picked, setPicked] = useState(null); // new photo, not saved yet
  const shown = picked || user.photo_url;

  const pick = async (fromCamera) => {
    try {
      const options = { mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8 };
      let res;
      if (fromCamera) {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          showAlert('Camera permission needed', 'Allow camera access in your phone settings to take a photo.');
          return;
        }
        res = await ImagePicker.launchCameraAsync(options);
      } else {
        res = await ImagePicker.launchImageLibraryAsync(options);
      }
      if (!res.canceled) setPicked(res.assets[0].uri);
    } catch (err) {
      showAlert(fromCamera ? 'Could not open the camera' : 'Could not open your gallery', errorMessage(err));
    }
  };

  const save = async () => {
    const url = await staff.uploadPhoto(picked);
    patchLocal({ photo_url: url, photo_local: picked });
  };

  return (
    <FormScreen
      section="Your media gallery"
      title="Your profile photo"
      subtitle="Hirers see this photo on the search cards before they open your detailed profile."
      navigation={navigation}
      onSave={save}
      saveLabel="Use photo"
      hideSkip
      saveDisabled={!picked}
      errorTitle="Photo upload failed"
    >
      <FormCard>
        <Text style={[font.small, { lineHeight: 19 }]}>
          Use a professional photo. Face should be visible with a decent background. Do not use group photos or with pets.
        </Text>

        <View style={styles.buttons}>
          <Button title="Choose from gallery" variant="outline" color={colors.navy} onPress={() => pick(false)} style={styles.smallBtn} />
          <Button title="Take a photo" variant="outline" color={colors.navy} onPress={() => pick(true)} style={styles.smallBtn} />
        </View>

        <View style={styles.preview}>
          {shown ? (
            <AuthImage uri={shown} fallbackUri={user.photo_local} style={styles.image} />
          ) : (
            <Ionicons name="person" size={72} color="#B8C7DA" />
          )}
        </View>
      </FormCard>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  buttons: { flexDirection: 'row', justifyContent: 'center', gap: spacing.md, marginTop: spacing.lg, flexWrap: 'wrap' },
  smallBtn: { height: 42, paddingHorizontal: 14, borderColor: '#D5E0EE', borderWidth: 1 },
  preview: {
    width: 240,
    height: 240,
    alignSelf: 'center',
    marginTop: spacing.lg,
    borderRadius: 22,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: { width: '100%', height: '100%' },
});
