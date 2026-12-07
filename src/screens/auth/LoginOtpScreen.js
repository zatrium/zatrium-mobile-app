import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Text } from 'react-native';
import { Button, Header, Screen } from '../../components';
import OtpInput from '../../components/OtpInput';
import { useAuth } from '../../context/AuthContext';
import { auth } from '../../api/services';
import { errorMessage } from '../../api/client';
import { colors, font, spacing } from '../../theme';
import { showAlert } from '../../components/AppAlert';

const RESEND_SECONDS = 120;
const clock = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

// Last step of sign in: the 6-digit code sent to the phone (or to the email after the password)
export default function LoginOtpScreen({ navigation, route }) {
  const { mode, identifier, password, role } = route.params;
  const { login, verifyLogin } = useAuth();
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [wait, setWait] = useState(RESEND_SECONDS);

  const target = mode === 'phone' ? `+91 •••• ${identifier.slice(-4)}` : identifier;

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
      await verifyLogin({ identifier, otp, role });
      // navigation switches automatically once AuthContext sets the user
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    try {
      if (mode === 'phone') await auth.sendLoginOtp({ phone: identifier });
      else await login({ identifier, password });
      setWait(RESEND_SECONDS);
      setOtp('');
    } catch (err) {
      showAlert('Could not send the code', errorMessage(err));
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Header
          title={mode === 'phone' ? 'Verify your phone number' : 'Enter the code'}
          subtitle={mode === 'phone' ? `We sent a 6-digit code to ${target}. It expires in 10 minutes.` : 'We sent a 6-digit code to your registered email or mobile number. It expires in 10 minutes.'}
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
          {mode === 'phone' ? 'Change number' : 'Back'}
        </Text>
      </KeyboardAvoidingView>
    </Screen>
  );
}
