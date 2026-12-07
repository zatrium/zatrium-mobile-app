import React, { useState } from 'react';
import { Text } from 'react-native';
import { Button, Header, Input, Screen } from '../../components';
import { CheckRow } from '../../components/ProfileBits';
import { useAuth } from '../../context/AuthContext';
import { errorMessage } from '../../api/client';
import { spacing } from '../../theme';
import { showAlert } from '../../components/AppAlert';

// Sign up, step 3: the mobile number is verified, now the account details. Creates the account.
export default function SignupDetailsScreen({ navigation, route }) {
  const { phone, role } = route.params;
  const isHirer = role === 'hirer';
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const set = (k) => (v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const submit = async () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Enter your full name';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = 'Enter a valid email';
    if (form.password.length < 8) e.password = 'At least 8 characters';
    if (!terms) e.terms = 'Please accept the terms to continue';
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    try {
      await register({ name: form.name.trim(), phone, email: form.email.trim(), password: form.password, role });
      // navigation switches automatically once the user is set
    } catch (err) {
      showAlert('Could not create account', errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Header
        title="Create your account"
        subtitle={`Mobile +91 ${phone} is verified. ${isHirer ? 'Post requirements and book verified staff.' : 'Build your profile and find event work.'}`}
      />

      <Input label="Full name" value={form.name} onChangeText={set('name')} placeholder="Ananya Sharma" autoCapitalize="words" error={errors.name} />
      <Input
        label="Email"
        value={form.email}
        onChangeText={set('email')}
        autoCapitalize="none"
        keyboardType="email-address"
        placeholder="you@company.com"
        error={errors.email}
      />
      <Input label="Password" value={form.password} onChangeText={set('password')} secureTextEntry placeholder="At least 8 characters" error={errors.password} />

      <CheckRow checked={terms} onToggle={() => setTerms((t) => !t)}>
        I accept the Zatrium terms of service and privacy policy.
      </CheckRow>
      {errors.terms ? <Text style={{ color: '#DC2626', fontSize: 12, marginBottom: spacing.md }}>{errors.terms}</Text> : null}

      <Button title="Create account" onPress={submit} loading={loading} />
    </Screen>
  );
}
