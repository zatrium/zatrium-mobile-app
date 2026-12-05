import React, { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Text } from 'react-native';
import { Button, Header, Screen } from '../../components';
import OtpInput from '../../components/OtpInput';
import { useAuth } from '../../context/AuthContext';
import { auth } from '../../api/services';
import { errorMessage } from '../../api/client';
import { colors, font, spacing } from '../../theme';

const RESEND_SECONDS = 120;
const clock = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

// Sign up, step 2: verify the mobile number, then the account is created
export default function SignupOtpScreen({ navigation, route }) {
  const { payload } = route.params;
  const { register } = useAuth();
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [wait, setWait] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (wait <= 0) return undefined;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const submit = async () => {
    if (otp.length !== 6) {
      setError('Enter the 6-digit code');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await auth.verifyPhoneOtp(payload.phone, otp);
    } catch (err) {
      setError(errorMessage(err));
      setLoading(false);
      return;
    }
    try {
      await register(payload); // navigation switches automatically once the user is set
    } catch (err) {
      Alert.alert('Could not create account', errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    try {
      await auth.sendPhoneOtp(payload.phone);
      setWait(RESEND_SECONDS);
      setOtp('');
    } catch (err) {
      Alert.alert('Could not send the code', errorMessage(err));
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Header
          title="Verify your phone number"
          subtitle={`We sent a 6-digit code to +91 •••• ${payload.phone.slice(-4)}. It expires in 10 minutes.`}
          onBack={() => navigation.goBack()}
        />

        <OtpInput value={otp} onChange={setOtp} error={error} autoFocus />

        <Button title="Verify" onPress={submit} loading={loading} disabled={otp.length !== 6} />

        <Text style={[font.small, { textAlign: 'center', marginTop: spacing.xl }]}>
          {wait > 0 ? (
            `Resend code in ${clock(wait)}`
          ) : (
            <Text style={{ color: colors.navy, fontWeight: '800' }} onPress={resend}>
              Resend code
            </Text>
          )}
        </Text>
        <Text style={[font.small, { textAlign: 'center', marginTop: spacing.lg }]} onPress={() => navigation.goBack()}>
          Change number
        </Text>
      </KeyboardAvoidingView>
    </Screen>
  );
}
