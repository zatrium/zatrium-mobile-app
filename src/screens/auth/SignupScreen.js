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
        title={isHirer ? 'Register as Hirer' : 'Register as Staff'}
        subtitle="Enter your mobile number. We will send a code to verify it."
        onBack={() => navigation.goBack()}
      />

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
        Already have an account?{' '}
        <Text style={{ color: colors.primary, fontWeight: '800' }} onPress={() => navigation.replace('Login', { role })}>
          Sign in
        </Text>
      </Text>
    </Screen>
  );
}
