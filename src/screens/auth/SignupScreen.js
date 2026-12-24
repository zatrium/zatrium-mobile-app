import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Button, Header, Input, Screen } from '../../components';
import { auth } from '../../api/services';
import { errorMessage } from '../../api/client';
import { colors, font, spacing } from '../../theme';
import { showAlert } from '../../components/AppAlert';

// Sign up, step 1 (same order as the website): only the mobile number. A code is sent to verify it,
// then the name / email / password step follows (SignupDetails).
export default function SignupScreen({ navigation, route }) {
  const role = route.params?.role || 'hirer';
  const isHirer = role === 'hirer';
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError('Enter a valid 10-digit mobile number');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await auth.sendPhoneOtp(phone);
      navigation.navigate('SignupOtp', { phone, role });
    } catch (err) {
      showAlert('Could not send the code', errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Header
        title={isHirer ? 'Sign up as a Hirer' : 'Sign up as Staff'}
        subtitle={
          isHirer
            ? "Enter your mobile number. We'll text a 6-digit code. You'll use Zatrium to search for the right talent."
            : "Enter your mobile number. We'll text a 6-digit code. This is how hirers and Zatrium reach you on event day."
        }
        onBack={() => navigation.goBack()}
      />

      <Text
        style={[font.body, { color: colors.primary, textDecorationLine: 'underline', marginBottom: spacing.lg }]}
        onPress={() => navigation.replace('Signup', { role: isHirer ? 'staff' : 'hirer' })}
      >
        {isHirer ? 'Looking to work events? Sign up as Staff.' : 'Looking to hire? Sign up as a Hirer.'}
      </Text>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ width: 76 }}>
          <Input label="Code" value="+91" disabled />
        </View>
        <View style={{ flex: 1 }}>
          <Input
            label="Mobile number"
            value={phone}
            onChangeText={(v) => {
              setPhone(v.replace(/\D/g, '').slice(0, 10));
              setError('');
            }}
            keyboardType="number-pad"
            placeholder="98xxxxxxxx"
            error={error}
          />
        </View>
      </View>

      <Button title="Send code" onPress={submit} loading={loading} disabled={phone.length < 10} />

      <Text style={[font.small, { textAlign: 'center', marginTop: spacing.xl }]}>
        <Text style={{ color: colors.primary, fontWeight: '800', textDecorationLine: 'underline' }} onPress={() => navigation.replace('Login', { role })}>
          Already have an account? Log in.
        </Text>
      </Text>
    </Screen>
  );
}
