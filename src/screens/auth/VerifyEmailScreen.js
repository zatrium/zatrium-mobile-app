import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Text } from 'react-native';
import { Button, Header, Screen } from '../../components';
import OtpInput from '../../components/OtpInput';
import { useAuth } from '../../context/AuthContext';
import { auth } from '../../api/services';
import { errorMessage } from '../../api/client';
import { font, spacing } from '../../theme';
import { showAlert } from '../../components/AppAlert';

const RESEND_SECONDS = 30;

// Shown after sign up (or sign in) until the email address is verified,
// because most of the API needs a verified email.
export default function VerifyEmailScreen() {
  const { user, patchLocal, logout, refreshProfile } = useAuth();
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [wait, setWait] = useState(RESEND_SECONDS);

  const send = async (quiet) => {
    try {
      await auth.sendEmailOtp();
      setWait(RESEND_SECONDS);
      if (!quiet) showAlert('Code sent', `We have emailed a new code to ${user.email}.`);
    } catch (err) {
      showAlert('Could not send the code', errorMessage(err));
    }
  };

  // Send the first code when the screen opens
  useEffect(() => {
    send(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (wait <= 0) return undefined;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const submit = async () => {
    if (otp.length !== 6) {
      setError('Enter the 6-digit code from your email');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await auth.verifyEmailOtp(otp);
      patchLocal({ email_verified: true }); // the navigator moves on by itself
      refreshProfile().catch(() => {}); // now the profile endpoints are allowed
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Header title="Verify your email" subtitle={`We emailed a code to ${user.email}`} />

        <OtpInput value={otp} onChange={setOtp} error={error} autoFocus />

        <Button title="Verify email" onPress={submit} loading={loading} disabled={otp.length !== 6} />

        <Text style={[font.small, { textAlign: 'center', marginTop: spacing.xl }]}>
          {wait > 0 ? (
            `Resend code in ${wait}s`
          ) : (
            <Text style={{ color: '#00417E', fontWeight: '800' }} onPress={() => send(false)}>
              Resend code
            </Text>
          )}
        </Text>
        <Text style={[font.small, { textAlign: 'center', marginTop: spacing.lg }]} onPress={logout}>
          Use a different account
        </Text>
      </KeyboardAvoidingView>
    </Screen>
  );
}
