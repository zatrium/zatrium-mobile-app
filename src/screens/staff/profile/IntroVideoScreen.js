import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../../../components';
import { CheckRow, FormCard, Notice } from '../../../components/ProfileBits';
import FormScreen from '../../../components/FormScreen';
import { useAuth } from '../../../context/AuthContext';
import { staff } from '../../../api/services';
import { errorMessage } from '../../../api/client';
import { MEDIA_LIMITS } from '../../../config';
import { colors, font, spacing } from '../../../theme';
import { showAlert } from '../../../components/AppAlert';

const { videoMinSec, videoMaxSec } = MEDIA_LIMITS;
const clock = (ms) => `${Math.floor(ms / 60000)}:${String(Math.round(ms / 1000) % 60).padStart(2, '0')}`;

// Intro video: record 15–40 s with the camera, tick the review consent, submit.
// The Zatrium team reviews it before hirers can see it.
export default function IntroVideoScreen({ navigation }) {
  const { user, patchLocal } = useAuth();
  const [video, setVideo] = useState(null); // { uri, duration }, recorded, not submitted yet
  const [consent, setConsent] = useState(false);
  const status = user.intro_video_status; // none | in_review | approved

  const record = async () => {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        showAlert('Camera permission needed', 'Allow camera access in your phone settings to record your video.');
        return;
      }
      const res = await ImagePicker.launchCameraAsync({
        mediaTypes: ['videos'],
        videoMaxDuration: videoMaxSec,
        cameraType: ImagePicker.CameraType?.front,
        quality: 0.7,
        videoQuality: ImagePicker.UIImagePickerControllerQualityType?.Medium, // smaller files upload faster
      });
      if (res.canceled) return;
      const a = res.assets[0];
      if (a.duration != null && a.duration < videoMinSec * 1000) {
        showAlert('Video too short', `Please record at least ${videoMinSec} seconds.`);
        return;
      }
      if (a.duration != null && a.duration > (videoMaxSec + 1) * 1000) {
        showAlert('Video too long', `Please keep the video under ${videoMaxSec} seconds.`);
        return;
      }
      const ext = (a.uri.split('?')[0].split('.').pop() || '').toLowerCase();
      if (['mov', '3gp', 'webm', 'avi', 'mkv'].includes(ext) && a.mimeType !== 'video/mp4') {
        showAlert('Video format not supported', 'Only MP4 videos can be uploaded. Please record the video again.');
        return;
      }
      const maxBytes = user.intro_video_max_bytes || 52428800; // 50 MB default on the server
      if (maxBytes && a.fileSize && a.fileSize > maxBytes) {
        const mb = (n) => (n / (1024 * 1024)).toFixed(1);
        showAlert('Video is too large', `This video is ${mb(a.fileSize)} MB. The limit is ${mb(maxBytes)} MB. Please record a shorter video.`);
        return;
      }
      setVideo({ uri: a.uri, duration: a.duration, size: a.fileSize });
    } catch (err) {
      showAlert('Could not open the camera', errorMessage(err));
    }
  };

  const save = async () => {
    const res = await staff.uploadIntroVideo(video.uri, { exists: status !== 'none' && !!status });
    patchLocal({ intro_video_status: res?.status || 'approved' });
  };

  const existing =
    status === 'in_review'
      ? 'Your video was submitted. You can record a new one.'
      : status === 'approved'
        ? 'Your video is uploaded. You can record a new one.'
        : null;

  return (
    <FormScreen
      section="Your media gallery"
      title="Your introduction video"
      subtitle="Create a short video about yourself. Hirer may see this video."
      navigation={navigation}
      onSave={save}
      saveLabel="Save video and submit for review."
      skipLabel="Skip for now"
      saveDisabled={!video || !consent}
      errorTitle="Video upload failed"
    >
      <FormCard
        title="Your introduction video"
        text={`Record your live introduction video. Make sure your face is visible and video is professional, relevant and impactful. The video may be watched by hirers. Maximum duration is ${videoMaxSec} seconds.`}
      >
        <View style={styles.drop}>
          {video ? (
            <>
              <Ionicons name="checkmark-circle" size={30} color={colors.success} />
              <Text style={styles.dropText}>
                Video recorded{video.duration != null ? ` · ${clock(video.duration)}` : ''}
              </Text>
              <Button title="Record again" onPress={record} style={styles.recBtn} />
            </>
          ) : (
            <>
              <Text style={styles.dropText}>
                {existing || `Record a ${videoMinSec}–${videoMaxSec} second introduction using your camera.`}
              </Text>
              <Button title="Record" onPress={record} style={styles.recBtn} />
            </>
          )}
        </View>

        <View style={{ marginTop: spacing.lg }}>
          <Notice tone="warn">Your video will be reviewed by the Zatrium team before it is shown to hirers.</Notice>
        </View>

        <View style={{ marginTop: spacing.md }}>
          <CheckRow checked={consent} onToggle={() => setConsent((v) => !v)}>
            The uploaded video will be submitted to Zatrium team for review before the content will be made available for hirers.
          </CheckRow>
        </View>
      </FormCard>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  drop: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#A9BBD0',
    borderRadius: 14,
    backgroundColor: '#F4F7FB',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    gap: spacing.md,
  },
  dropText: { ...font.small, color: colors.text, textAlign: 'center', lineHeight: 19 },
  recBtn: { height: 42, backgroundColor: colors.navy, borderRadius: 10, paddingHorizontal: 28 },
});
