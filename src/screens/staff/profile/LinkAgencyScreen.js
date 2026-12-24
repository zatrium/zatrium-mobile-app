import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Input } from '../../../components';
import { FieldLabel, FormCard, Notice } from '../../../components/ProfileBits';
import FormScreen from '../../../components/FormScreen';
import { useAuth } from '../../../context/AuthContext';
import { agency } from '../../../api/services';
import { errorMessage } from '../../../api/client';
import { colors, font, spacing } from '../../../theme';
import { showAlert } from '../../../components/AppAlert';

const WINDOW_DAYS = 30;

// Link Agency Partner (FRD 4.2 - 4.4):
// only after KYC, within 30 days of KYC completion; enter code -> check agency name -> confirm (permanent).
export default function LinkAgencyScreen({ navigation }) {
  const { user, patchLocal } = useAuth();
  const [code, setCode] = useState('');
  const [found, setFound] = useState(null); // valid agency waiting for confirmation
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);
  const [saving, setSaving] = useState(false);

  // Ask the server whether this staff member is already linked (works after reinstall / on another phone)
  useEffect(() => {
    let alive = true;
    agency.current(user.id).then((a) => { if (alive && a) patchLocal({ agency: a }); }).catch(() => {});
    return () => { alive = false; };
  }, [user.id]);

  const verified = user.identity_status === 'verified';
  const doneAt = user.kyc_completed_at ? new Date(user.kyc_completed_at) : null;
  const daysLeft = doneAt ? Math.ceil(WINDOW_DAYS - (Date.now() - doneAt.getTime()) / 86400000) : null;
  const expired = verified && daysLeft !== null && daysLeft <= 0;
  const linked = user.agency;

  const check = async () => {
    setChecking(true);
    setError('');
    setFound(null);
    try {
      setFound(await agency.validate(code));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setChecking(false);
    }
  };

  const confirm = async () => {
    setSaving(true);
    try {
      const a = await agency.link(user.id, found);
      patchLocal({ agency: a });
      setFound(null);
      setCode('');
      showAlert('Agency linked', `Your profile is now linked to ${a.name}.`, undefined, { tone: 'success' });
    } catch (err) {
      showAlert('Could not link the agency', errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  let body;
  if (linked) {
    body = (
      <FormCard>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Ionicons name="business" size={26} color={colors.navy} />
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>LINKED AGENCY</Text>
            <Text style={styles.name}>{linked.name}</Text>
            <Text style={font.small}>Code {linked.code}</Text>
          </View>
        </View>
        <Text style={[font.small, { marginTop: spacing.md }]}>
          Your profile is permanently linked to this agency. To correct it, please contact Zatrium support.
        </Text>
      </FormCard>
    );
  } else if (!verified) {
    body = <Notice>Complete your KYC first. You can link an agency partner after your identity is verified.</Notice>;
  } else if (expired) {
    body = <Notice>The {WINDOW_DAYS}-day period to link an agency after KYC has ended, so this option is no longer available.</Notice>;
  } else {
    body = (
      <>
        {daysLeft !== null ? (
          <Text style={[font.small, { marginBottom: spacing.md }]}>
            You can link an agency for {daysLeft} more {daysLeft === 1 ? 'day' : 'days'}.
          </Text>
        ) : null}
        <FieldLabel>AGENCY CODE</FieldLabel>
        <Input
          value={code}
          onChangeText={(v) => {
            setCode(v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20));
            setFound(null);
            setError('');
          }}
          placeholder="e.g. AGT2026X01"
          autoCapitalize="characters"
          autoCorrect={false}
          error={error}
        />

        {!found ? (
          <Button title="Check code" onPress={check} loading={checking} disabled={code.length < 4} style={{ backgroundColor: colors.navy }} />
        ) : (
          <>
            <View style={styles.valid}>
              <Ionicons name="checkmark-circle" size={18} color={colors.success} />
              <Text style={styles.validText}>Valid agency code</Text>
            </View>
            <FormCard>
              <Text style={styles.label}>AGENCY NAME</Text>
              <Text style={styles.name}>{found.name}</Text>
              <Text style={[font.small, { marginTop: 4 }]}>Please verify the agency name before confirming.</Text>
            </FormCard>
            <Text style={styles.confirmTitle}>Confirm agency association?</Text>
            <Text style={[font.small, { lineHeight: 19 }]}>
              Once confirmed, your profile will be permanently linked to this agency. You cannot change the association yourself.
            </Text>
            <Button title="Confirm & Link Agency" onPress={confirm} loading={saving} style={{ marginTop: spacing.lg, backgroundColor: colors.navy }} />
          </>
        )}
      </>
    );
  }

  return (
    <FormScreen
      section="Other settings"
      title="Link Agency Partner"
      subtitle="Enter the referral code provided by your agency partner."
      navigation={navigation}
      hideFooter
    >
      {body}
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 11, fontWeight: '800', letterSpacing: 0.6, color: colors.muted },
  name: { fontSize: 16, fontWeight: '800', color: colors.navy, marginTop: 2 },
  valid: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: spacing.md },
  validText: { fontSize: 14, fontWeight: '700', color: colors.success },
  confirmTitle: { fontSize: 15, fontWeight: '800', color: colors.navy, marginTop: spacing.lg, marginBottom: 4 },
});
