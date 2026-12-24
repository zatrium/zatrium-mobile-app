import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, Chip, Header, Input, Screen } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { auth } from '../../api/services';
import { errorMessage } from '../../api/client';
import { USE_MOCK_ACCOUNT } from '../../config';
import { colors, font, spacing } from '../../theme';
import { showAlert } from '../../components/AppAlert';

// Same options as the website: log in with email + password, or get a code on the mobile number
export default function LoginScreen({ navigation, route }) {
  const { login } = useAuth();
  const [role, setRole] = useState(route.params?.role || 'hirer');
  const [mode, setMode] = useState('email'); // 'email' | 'phone'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const submit = async () => {
    const e = {};
    if (mode === 'email') {
      if (!/^\S+@\S+\.\S+$/.test(email.trim())) e.email = 'Enter a valid email';
      if (!password) e.password = 'Enter your password';
    } else if (!/^[6-9]\d{9}$/.test(phone)) {
      e.phone = 'Enter a valid 10-digit mobile number';
    }
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    try {
      if (mode === 'email') {
        const res = await login({ identifier: email.trim(), password });
        if (res.requires_2fa === false) return; // already signed in, the app opens by itself
        navigation.navigate('LoginOtp', { mode, identifier: email.trim(), password, role });
      } else {
        await auth.sendLoginOtp({ phone });
        navigation.navigate('LoginOtp', { mode, identifier: phone, role });
      }
    } catch (err) {
      showAlert(mode === 'email' ? 'Could not log in' : 'Could not send the code', errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const forgot = async () => {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setErrors({ email: 'Enter your email first' });
      return;
    }
    setErrors({});
    try {
      await auth.requestPasswordReset(email.trim());
      showAlert('Check your email', 'If this email has an account, we have sent a link to reset your password.');
    } catch (err) {
      showAlert('Could not send the link', errorMessage(err));
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Header title="Welcome back" onBack={() => navigation.goBack()} />

        {USE_MOCK_ACCOUNT ? (
          <>
            <Text style={[font.small, { marginBottom: 8 }]}>I am a…</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: spacing.xl }}>
              <Chip label="Hirer" icon="people" selected={role === 'hirer'} onPress={() => setRole('hirer')} />
              <Chip label="Event staff" icon="sparkles" selected={role === 'staff'} onPress={() => setRole('staff')} />
            </View>
          </>
        ) : null}

        <View style={styles.tabs}>
          {[
            ['email', 'Email'],
            ['phone', 'Phone'],
          ].map(([k, label]) => (
            <Pressable key={k} onPress={() => { setMode(k); setErrors({}); }} style={[styles.tab, mode === k && styles.tabOn]}>
              <Text style={[styles.tabText, mode === k && { color: colors.navy }]}>{label}</Text>
            </Pressable>
          ))}
        </View>

        {mode === 'email' ? (
          <>
            <Input
              label="Email"
              value={email}
              onChangeText={(v) => {
                setEmail(v);
                setErrors((x) => ({ ...x, email: undefined }));
              }}
              autoCapitalize="none"
              keyboardType="email-address"
              error={errors.email}
            />
            <Input label="Password" value={password} onChangeText={(v) => {
                setPassword(v);
                setErrors((x) => ({ ...x, password: undefined }));
              }} secureTextEntry error={errors.password} />
            <Text style={styles.forgot} onPress={forgot}>
              Forgot password?
            </Text>
            <Button title="Log in" onPress={submit} loading={loading} />
          </>
        ) : (
          <>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ width: 76 }}>
                <Input label="Code" value="+91" disabled />
              </View>
              <View style={{ flex: 1 }}>
                <Input
                  label="Mobile number"
                  value={phone}
                  onChangeText={(v) => setPhone(v.replace(/\D/g, '').slice(0, 10))}
                  keyboardType="number-pad"
                  error={errors.phone}
                />
              </View>
            </View>
            <Button title="Send code" onPress={submit} loading={loading} disabled={phone.length < 10} />
          </>
        )}

        <Text style={[font.small, styles.link]} onPress={() => setMode(mode === 'email' ? 'phone' : 'email')}>
          {mode === 'email' ? 'Use a code instead' : 'Use email and password instead'}
        </Text>
        <Text style={[font.small, styles.link]} onPress={() => navigation.navigate('ChooseRole')}>
          Create Account
        </Text>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', backgroundColor: '#E6EFFA', borderRadius: 14, padding: 3, marginBottom: spacing.lg },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 12 },
  tabOn: { backgroundColor: '#fff' },
  tabText: { fontSize: 14, fontWeight: '600', color: '#6B86A3' },
  forgot: { alignSelf: 'flex-end', color: colors.navy, fontSize: 13, fontWeight: '600', marginBottom: spacing.lg, marginTop: -4 },
  link: { textAlign: 'center', color: colors.navy, fontWeight: '600', marginTop: spacing.xl },
});
