import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Text, View } from 'react-native';
import { Button, Chip, Header, Input, Screen } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { errorMessage } from '../../api/client';
import { font, spacing } from '../../theme';

export default function LoginScreen({ navigation, route }) {
  const { login } = useAuth();
  const [role, setRole] = useState(route.params?.role || 'hirer');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const submit = async () => {
    const e = {};
    if (!identifier.trim()) e.identifier = 'Enter your phone or email';
    if (password.length < 6) e.password = 'At least 6 characters';
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    try {
      await login({ identifier: identifier.trim(), password, role });
      // navigation switches automatically once AuthContext sets the user
    } catch (err) {
      Alert.alert('Could not sign in', errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Header title="Welcome back" subtitle="Sign in to your Zatrium account" onBack={() => navigation.goBack()} />

        <Text style={[font.small, { marginBottom: 8 }]}>I am a…</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: spacing.xl }}>
          <Chip label="Hirer" icon="people" selected={role === 'hirer'} onPress={() => setRole('hirer')} />
          <Chip label="Event staff" icon="sparkles" selected={role === 'staff'} onPress={() => setRole('staff')} />
        </View>

        <Input
          label="Phone or Email"
          value={identifier}
          onChangeText={setIdentifier}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="98xxxxxxxx or you@company.com"
          error={errors.identifier}
        />
        <Input
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="••••••••"
          error={errors.password}
        />

        <Button title="Sign in" onPress={submit} loading={loading} style={{ marginTop: spacing.sm }} />

        <Text style={[font.small, { textAlign: 'center', marginTop: spacing.xl }]}>
          New here?{' '}
          <Text style={{ color: '#1C3CCD', fontWeight: '800' }} onPress={() => navigation.replace('Signup', { role })}>
            Create an account
          </Text>
        </Text>
      </KeyboardAvoidingView>
    </Screen>
  );
}
