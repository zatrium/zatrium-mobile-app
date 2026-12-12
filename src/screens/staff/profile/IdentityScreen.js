import React, { useState } from 'react';
import { Linking, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Input } from '../../../components';
import { FieldLabel, FormCard } from '../../../components/ProfileBits';
import FormScreen from '../../../components/FormScreen';
import { useAuth } from '../../../context/AuthContext';
import { staff } from '../../../api/services';
import { errorMessage } from '../../../api/client';
import { USE_MOCK_ACCOUNT } from '../../../config';
import { colors, font, spacing } from '../../../theme';
import { showAlert } from '../../../components/AppAlert';

// Identity verification: the staff member types their name exactly as on Aadhaar, then "Continue KYC"
// starts DigiLocker + live selfie (the backend gives a URL that opens in the browser).
export default function IdentityScreen({ navigation }) {
  const { user, patchLocal } = useAuth();
  const status = user.identity_status;
  const verified = status === 'verified';
  const [name, setName] = useState(user.aadhaar_name || '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const start = async () => {
    if (name.trim().length < 2) {
      setError('Enter your name as it is on your Aadhaar card');
      return false;
    }
    setError('');
    const res = await staff.startIdentity({ aadhaarName: name.trim() });
    const isVerified = res.status === 'verified';
    patchLocal({
      aadhaar_name: name.trim(),
      identity_status: isVerified ? 'verified' : 'in_review',
      ...(isVerified ? { aadhaar_verified: true } : {}),
    });
    if (res.url) {
      await Linking.openURL(res.url);
    } else if (!isVerified) {
      showAlert(
        'KYC started',
        'Your identity check has been created. Finish DigiLocker and the selfie step to complete it, then tap "Refresh status" here.'
      );
    }
    return false; // stay on this screen so the status stays visible (do not jump back to the profile)
  };

  const refreshStatus = async () => {
    setBusy(true);
    try {
      const res = await staff.identityStatus();
      patchLocal({ identity_status: res.status, ...(res.status === 'verified' ? { aadhaar_verified: true } : {}) });
      if (res.status !== 'verified') showAlert('Still in progress', 'Your verification is not complete yet.');
    } catch (err) {
      showAlert('Could not check the status', errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  // Mock mode only: there is no DigiLocker, so this button marks the open check as passed.
  const demoVerify = async () => {
    setBusy(true);
    try {
      await staff.demoVerifyIdentity();
      patchLocal({ identity_status: 'verified', aadhaar_verified: true });
    } catch (err) {
      showAlert('Could not verify', errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <FormScreen
      section="Identity"
      title="Identity verification"
      subtitle="Verify your identity using DigiLocker and a live selfie."
      navigation={navigation}
      onSave={verified ? async () => {} : start}
      saveLabel={verified ? 'Done' : status === 'expired' ? 'Start again' : 'Continue KYC'}
      skipLabel="Skip for now"
      hideSkip={verified}
      errorTitle="Could not start verification"
    >
      {verified ? (
        <FormCard>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Ionicons name="shield-checkmark" size={26} color={colors.success} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15, fontWeight: '800', color: colors.navy }}>Identity verified</Text>
              <Text style={[font.small, { marginTop: 2 }]}>Hirers see a verified badge on your profile.</Text>
            </View>
          </View>
          <View style={{ height: spacing.lg }} />
          <FieldLabel>Name as on Aadhaar</FieldLabel>
          <Input value={name} disabled style={{ marginBottom: 0 }} />
        </FormCard>
      ) : (
        <>
          <FieldLabel>Name as on Aadhaar</FieldLabel>
          <Input
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            error={error}
            style={{ marginBottom: 0 }}
          />
          <Text style={[font.small, { marginTop: spacing.sm }]}>Enter it exactly as on your Aadhaar card.</Text>

          {status === 'expired' ? (
            <Text style={[font.body, { color: colors.muted, marginTop: spacing.lg, lineHeight: 20 }]}>This check expired. Start again.</Text>
          ) : null}

          {status === 'in_review' ? (
            <Text style={[font.body, { color: colors.muted, marginTop: spacing.lg, lineHeight: 20 }]}>
              This check is still open. Continue to finish DigiLocker and the selfie.
            </Text>
          ) : null}

          {!USE_MOCK_ACCOUNT && status === 'in_review' ? (
            <Button
              title="Refresh status"
              variant="outline"
              color={colors.navy}
              onPress={refreshStatus}
              loading={busy}
              style={{ marginTop: spacing.xl, borderColor: colors.navy }}
            />
          ) : null}

          {USE_MOCK_ACCOUNT && status === 'in_review' ? (
            <Button
              title="Demo: complete verification"
              variant="outline"
              color={colors.navy}
              onPress={demoVerify}
              loading={busy}
              style={{ marginTop: spacing.xl, borderColor: colors.navy }}
            />
          ) : null}
        </>
      )}
    </FormScreen>
  );
}
