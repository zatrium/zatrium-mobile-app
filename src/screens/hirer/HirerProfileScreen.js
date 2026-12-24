import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Avatar, Button, Card, Header, Input, Loading, Screen, SectionTitle, StatusBadge } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { hirer } from '../../api/services';
import { errorMessage } from '../../api/client';
import { showAlert } from '../../components/AppAlert';
import { colors, font, spacing } from '../../theme';

const EMPTY = { first_name: '', last_name: '', address: '', city: '', state: '', pincode: '', gstin: '' };

// Personal details, billing details, identity check and password
export default function HirerProfileScreen({ navigation }) {
  const { user, patchLocal } = useAuth();
  const [name, setName] = useState(user.name || '');
  const [savingName, setSavingName] = useState(false);

  const [billing, setBilling] = useState(EMPTY);
  const [hasBilling, setHasBilling] = useState(false);
  const [loadingBilling, setLoadingBilling] = useState(true);
  const [savingBilling, setSavingBilling] = useState(false);

  const [kyc, setKyc] = useState(null);

  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    hirer
      .getBilling()
      .then((b) => {
        if (b) {
          setHasBilling(true);
          setBilling({ ...EMPTY, ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, b[k] || ''])) });
        }
      })
      .catch(() => {})
      .finally(() => setLoadingBilling(false));
    hirer.getKyc().then(setKyc).catch(() => {});
  }, []);

  const setB = (k) => (v) => setBilling((p) => ({ ...p, [k]: v }));

  const saveName = async () => {
    if (name.trim().length < 2) return showAlert('Enter your name');
    setSavingName(true);
    try {
      await hirer.saveDisplayName(name.trim());
      patchLocal({ name: name.trim() });
      showAlert('Name saved');
    } catch (e) {
      showAlert('Could not save', errorMessage(e));
    } finally {
      setSavingName(false);
    }
  };

  const saveBilling = async () => {
    const b = billing;
    if (!b.first_name.trim() || !b.last_name.trim()) return showAlert('Enter first and last name');
    if (!b.address.trim() || !b.city.trim() || !b.state.trim()) return showAlert('Enter the full address', 'Address, city and state are needed.');
    if (!/^\d{6}$/.test(b.pincode.trim())) return showAlert('Invalid pincode', 'Enter a 6-digit pincode.');
    if (b.gstin.trim() && !/^[0-9A-Z]{15}$/.test(b.gstin.trim().toUpperCase())) return showAlert('Invalid GSTIN', 'Enter a 15-character GSTIN.');
    setSavingBilling(true);
    try {
      await hirer.saveBilling({ ...b, gstin: b.gstin.trim().toUpperCase() }, hasBilling);
      setHasBilling(true);
      showAlert('Billing details saved');
    } catch (e) {
      showAlert('Could not save', errorMessage(e));
    } finally {
      setSavingBilling(false);
    }
  };

  const changePassword = async () => {
    if (!pw.current || pw.next.length < 8) return showAlert('Check the passwords', 'New password must be at least 8 characters.');
    if (pw.next !== pw.confirm) return showAlert('Passwords do not match');
    setSavingPw(true);
    try {
      await hirer.changePassword(pw);
      setPw({ current: '', next: '', confirm: '' });
      showAlert('Password changed');
    } catch (e) {
      showAlert('Could not change password', errorMessage(e));
    } finally {
      setSavingPw(false);
    }
  };

  const kycStatus = kyc?.status || 'NOT_STARTED';

  return (
    <Screen>
      <Header title="My profile" onBack={() => navigation.goBack()} />
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Avatar name={user.name} size={60} />
          <View style={{ flex: 1 }}>
            <Text style={font.h2}>{user.name}</Text>
            <Text style={font.small}>Hirer · Zatrium ID {user.zatrium_id ?? user.id}</Text>
          </View>
        </View>
      </Card>

      <SectionTitle>1. Personal details</SectionTitle>
      <Input label="Display name" value={name} onChangeText={setName} />
      <Input label="Phone" value={user.phone || ''} disabled />
      <Input label="Email" value={user.email || ''} disabled />
      <Button title="Save name" variant="outline" onPress={saveName} loading={savingName} />

      <SectionTitle>2. Billing details</SectionTitle>
      {loadingBilling ? (
        <Loading />
      ) : (
        <>
          <Input label="First name" value={billing.first_name} onChangeText={setB('first_name')} />
          <Input label="Last name" value={billing.last_name} onChangeText={setB('last_name')} />
          <Input label="Address" value={billing.address} onChangeText={setB('address')} multiline />
          <Input label="City" value={billing.city} onChangeText={setB('city')} />
          <Input label="State" value={billing.state} onChangeText={setB('state')} />
          <Input label="Pincode" value={billing.pincode} onChangeText={setB('pincode')} keyboardType="number-pad" maxLength={6} />
          <Input label="GSTIN (optional)" value={billing.gstin} onChangeText={setB('gstin')} autoCapitalize="characters" maxLength={15} placeholder="22AAAAA0000A1Z5" />
          <Button title="Save billing details" onPress={saveBilling} loading={savingBilling} />
        </>
      )}

      <SectionTitle>3. Identity check</SectionTitle>
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={font.body}>Identity verification</Text>
          <StatusBadge status={kycStatus === 'VERIFIED' ? 'verified' : kycStatus === 'NOT_STARTED' ? 'pending' : kycStatus.toLowerCase()} />
        </View>
        <Text style={[font.small, { marginTop: 6 }]}>
          {kycStatus === 'VERIFIED' ? 'Your identity is verified.' : 'Identity verification can be completed from the Zatrium website for now.'}
        </Text>
      </Card>

      <SectionTitle>4. Change password</SectionTitle>
      <Input label="Current password" value={pw.current} onChangeText={(v) => setPw((p) => ({ ...p, current: v }))} secureTextEntry autoCapitalize="none" />
      <Input label="New password" value={pw.next} onChangeText={(v) => setPw((p) => ({ ...p, next: v }))} secureTextEntry autoCapitalize="none" />
      <Input label="Confirm new password" value={pw.confirm} onChangeText={(v) => setPw((p) => ({ ...p, confirm: v }))} secureTextEntry autoCapitalize="none" />
      <Button title="Change password" variant="outline" onPress={changePassword} loading={savingPw} />
      <View style={{ height: spacing.xl }} />
    </Screen>
  );
}
