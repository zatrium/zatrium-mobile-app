import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Text, View } from 'react-native';
import { Button, Chip, Header, Input, Screen } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { auth } from '../../api/services';
import { errorMessage } from '../../api/client';
import { CheckRow } from '../../components/ProfileBits';
import { CITIES, USE_MOCK_ACCOUNT } from '../../config';
import { font, spacing } from '../../theme';

export default function SignupScreen({ navigation, route }) {
  const role = route.params?.role || 'hirer';
  const isHirer = role === 'hirer';

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    company: '',
    city: CITIES[0],
  });
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Enter your full name';
    if (!/^[6-9]\d{9}$/.test(form.phone)) e.phone = 'Enter a valid 10-digit mobile number';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = 'Enter a valid email';
    if (form.password.length < 8) e.password = 'At least 8 characters';
    if (!terms) e.terms = 'Please accept the terms to continue';
    if (USE_MOCK_ACCOUNT && isHirer && !form.company.trim()) e.company = 'Enter your company or brand name';
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    try {
      const payload = {
        name: form.name.trim(),
        phone: form.phone,
        email: form.email.trim(),
        password: form.password,
        role,
        ...(USE_MOCK_ACCOUNT ? { city: form.city, ...(isHirer ? { company: form.company.trim() } : {}) } : {}),
      };
      // The mobile number is verified with a code first, then the account is created
      await auth.sendPhoneOtp(form.phone);
      navigation.navigate('SignupOtp', { payload });
    } catch (err) {
      Alert.alert('Could not create account', errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Header
          title={isHirer ? 'Hirer account' : 'Join as staff'}
          subtitle={isHirer ? 'Post requirements and book verified staff' : 'Build your profile and find event work'}
          onBack={() => navigation.goBack()}
        />

        <Input label="Full name" value={form.name} onChangeText={set('name')} placeholder="Ananya Sharma" error={errors.name} />
        <Input
          label="Mobile number"
          value={form.phone}
          onChangeText={(v) => set('phone')(v.replace(/\D/g, '').slice(0, 10))}
          keyboardType="number-pad"
          placeholder="98xxxxxxxx"
          error={errors.phone}
        />
        <Input
          label="Email"
          value={form.email}
          onChangeText={set('email')}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="you@company.com"
          error={errors.email}
        />
        {USE_MOCK_ACCOUNT && isHirer ? (
          <Input label="Company / Brand" value={form.company} onChangeText={set('company')} placeholder="ABC Exhibitions Pvt Ltd" error={errors.company} />
        ) : null}

        {USE_MOCK_ACCOUNT ? (
          <>
            <Text style={[font.body, { fontWeight: '600', marginBottom: 8 }]}>City</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: spacing.lg }}>
              {CITIES.map((c) => (
                <Chip key={c} label={c} icon="location" selected={form.city === c} onPress={() => set('city')(c)} />
              ))}
            </View>
          </>
        ) : null}

        <Input label="Password" value={form.password} onChangeText={set('password')} secureTextEntry placeholder="At least 8 characters" error={errors.password} />

        <CheckRow checked={terms} onToggle={() => setTerms((t) => !t)}>
          I accept the Zatrium terms of service and privacy policy.
        </CheckRow>
        {errors.terms ? <Text style={{ color: '#DC2626', fontSize: 12, marginBottom: spacing.md }}>{errors.terms}</Text> : null}

        <Button title="Create account" onPress={submit} loading={loading} />

        {!isHirer ? (
          <Text style={[font.small, { marginTop: spacing.md, textAlign: 'center' }]}>
            Identity verification is done after you create your account.
          </Text>
        ) : null}

        <Text style={[font.small, { textAlign: 'center', marginTop: spacing.xl }]}>
          Already have an account?{' '}
          <Text style={{ color: '#1C3CCD', fontWeight: '800' }} onPress={() => navigation.replace('Login', { role })}>
            Sign in
          </Text>
        </Text>
      </KeyboardAvoidingView>
    </Screen>
  );
}
