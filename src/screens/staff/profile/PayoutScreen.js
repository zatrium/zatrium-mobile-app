import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Input } from '../../../components';
import { CheckRow, FieldLabel, FormCard, Notice } from '../../../components/ProfileBits';
import FormScreen from '../../../components/FormScreen';
import { useAuth } from '../../../context/AuthContext';
import { staff } from '../../../api/services';
import { colors, font, radius, spacing } from '../../../theme';
import { showAlert } from '../../../components/AppAlert';

const MODES = [
  { key: 'upi', label: 'UPI' },
  { key: 'bank', label: 'Bank account' },
];

// Payout details. Locked until identity is verified:
// the mode switch and the fields are greyed out and Save stays disabled.
export default function PayoutScreen({ navigation }) {
  const { user, patchLocal } = useAuth();
  const verified = user.identity_status === 'verified';
  const [method, setMethod] = useState('upi');
  const [upi, setUpi] = useState('');
  const [holder, setHolder] = useState('');
  const [acct, setAcct] = useState('');
  const [ifsc, setIfsc] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [errors, setErrors] = useState({});

  // KYC is mandatory before payout details: if it is pending, say so and open the KYC screen
  useEffect(() => {
    if (verified) return;
    showAlert('Complete KYC first', 'Your KYC is pending. Please complete identity verification before adding payout details.', [
      { text: 'Not now', style: 'cancel', onPress: () => navigation.goBack() },
      { text: 'Go to KYC', onPress: () => navigation.replace('Identity') },
    ]);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const filled = method === 'upi' ? upi.trim().length > 0 : holder.trim().length > 0 && acct.length > 0 && ifsc.length > 0;
  const canSave = verified && confirmed && filled;

  const save = async () => {
    const e = {};
    if (method === 'upi') {
      if (!/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(upi.trim())) e.upi = 'Enter a valid UPI ID, e.g. name@upi';
    } else {
      if (holder.trim().length < 2) e.holder = 'Enter the account holder name';
      if (!/^\d{9,18}$/.test(acct)) e.acct = 'Account number should be 9–18 digits';
      if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc.toUpperCase())) e.ifsc = 'Enter a valid IFSC, e.g. HDFC0001234';
    }
    setErrors(e);
    if (Object.keys(e).length) return false;

    const res = await staff.savePayout(
      method === 'upi'
        ? { method, upi_id: upi.trim() }
        : { method, account_holder: holder.trim(), account_number: acct, ifsc: ifsc.toUpperCase() }
    );
    // The backend has saved it; the app keeps only a masked summary
    patchLocal(res);
  };

  return (
    <FormScreen
      section="Account"
      title="Add payout details"
      subtitle="Choose your payout mode and provide your details to get ready to receive payments through Zatrium. Your payout information stays private and is never shown to hirers."
      navigation={navigation}
      onSave={save}
      saveLabel="Save payout"
      skipLabel="Skip for now"
      saveDisabled={!canSave}
    >
      <View style={styles.seg}>
        {MODES.map((m) => {
          const on = method === m.key;
          return (
            <Pressable
              key={m.key}
              disabled={!verified}
              onPress={() => setMethod(m.key)}
              style={[styles.segBtn, on && styles.segOn, !verified && { opacity: 0.55 }]}
            >
              <Text style={[styles.segText, on && { color: '#fff' }]}>{m.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {!verified ? (
        <View style={{ marginBottom: spacing.lg }}>
          <Notice>
            Complete Aadhaar identity verification before adding or updating payout details, including UPI.{'\n'}
            <Text style={styles.link} onPress={() => navigation.navigate('Identity')}>
              Verify your identity
            </Text>
          </Notice>
        </View>
      ) : null}

      {method === 'upi' ? (
        <FormCard title="UPI ID" text="Your UPI ID for receiving payments. You must use your own UPI ID">
          <FieldLabel>UPI ID</FieldLabel>
          <Input
            value={upi}
            onChangeText={setUpi}
            autoCapitalize="none"
            placeholder="name@upi"
            disabled={!verified}
            error={errors.upi}
            style={{ marginBottom: 0 }}
          />
        </FormCard>
      ) : (
        <FormCard title="Bank account" text="Your bank account for receiving payments. You must use your own account">
          <FieldLabel>Account holder name</FieldLabel>
          <Input value={holder} onChangeText={setHolder} placeholder="As per bank records" disabled={!verified} error={errors.holder} />
          <FieldLabel>Account number</FieldLabel>
          <Input
            value={acct}
            onChangeText={(v) => setAcct(v.replace(/\D/g, '').slice(0, 18))}
            keyboardType="number-pad"
            disabled={!verified}
            error={errors.acct}
          />
          <FieldLabel>IFSC code</FieldLabel>
          <Input
            value={ifsc}
            onChangeText={(v) => setIfsc(v.toUpperCase().slice(0, 11))}
            autoCapitalize="characters"
            placeholder="HDFC0001234"
            disabled={!verified}
            error={errors.ifsc}
            style={{ marginBottom: 0 }}
          />
        </FormCard>
      )}

      <CheckRow checked={confirmed} onToggle={() => setConfirmed((v) => !v)} disabled={!verified}>
        I confirm that I am authorised to use these payout details to receive payments.
      </CheckRow>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  seg: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.lg },
  segBtn: {
    flex: 1,
    height: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#D5E0EE',
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segOn: { backgroundColor: colors.navy, borderColor: colors.navy },
  segText: { fontSize: 14, fontWeight: '700', color: colors.navy },
  link: { fontWeight: '700', textDecorationLine: 'underline', color: colors.navy },
});
