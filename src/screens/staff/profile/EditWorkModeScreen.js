import React, { useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import FormScreen from '../../../components/FormScreen';
import { useAuth } from '../../../context/AuthContext';
import { colors, spacing } from '../../../theme';

// One on/off switch. "on" = hirers can send booking requests; existing confirmed bookings are never affected.
export default function EditWorkModeScreen({ navigation }) {
  const { user, updateProfile } = useAuth();
  const [on, setOn] = useState((user.work_mode || 'open') === 'open');

  return (
    <FormScreen
      section="Availability"
      title="Work mode"
      subtitle="Choose whether hirers can send you new booking requests."
      navigation={navigation}
      onSave={() => updateProfile({ work_mode: on ? 'open' : 'paused' })}
      saveLabel="Save work mode"
    >
      <View style={styles.card}>
        <View style={styles.head}>
          <Text style={styles.headLabel}>WORK MODE</Text>
          <Text style={styles.headTitle}>
            {on ? 'Work mode is on. You are open for accepting new orders' : 'Work mode is off. You are not accepting new orders'}
          </Text>
        </View>
        <View style={styles.body}>
          <Text style={styles.bodyText}>
            You can change your work mode anytime. Your existing confirmed bookings will not be impacted. You will not get any new
            orders when your work mode is off. To avoid no-show you must service your existing bookings that you have accepted
          </Text>
          <Switch value={on} onValueChange={setOn} trackColor={{ false: '#CBD5E1', true: colors.navy }} thumbColor="#fff" />
        </View>
      </View>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#DCE6F2',
    backgroundColor: colors.card,
  },
  head: { backgroundColor: colors.navy, padding: spacing.lg },
  headLabel: { color: '#A9C3E0', fontSize: 11, letterSpacing: 1.4, fontWeight: '700' },
  headTitle: { color: '#fff', fontSize: 17, fontWeight: '800', marginTop: 6, lineHeight: 23 },
  body: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  bodyText: { flex: 1, fontSize: 13, lineHeight: 20, color: colors.muted },
});
