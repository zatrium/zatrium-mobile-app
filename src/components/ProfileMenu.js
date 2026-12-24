import React, { useEffect, useRef, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useAuth } from '../context/AuthContext';
import { colors, font, shadow, spacing } from '../theme';
import { showAlert } from './AppAlert';

// Dropdown under the avatar (like the web header): name, Zatrium ID + Copy, Profile, Change password, Log out.
export default function ProfileMenu({ visible, onClose }) {
  const { user, logout } = useAuth();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  const zid = String(user.zatrium_id ?? user.id ?? '');

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await Clipboard.setStringAsync(zid);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1500);
    } catch (e) {
      showAlert('Could not copy', 'Please try again.');
    }
  };

  const linkAgency = () => {
    onClose();
    navigation.navigate('LinkAgency');
  };

  const changePassword = () => {
    onClose();
    showAlert('Change password', 'This feature will be available shortly.');
  };

  const signOut = () => {
    onClose();
    logout();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      <View style={[styles.panel, { top: insets.top + 56 }]}>
        <Text style={styles.name} numberOfLines={1}>
          {user.name}
        </Text>

        {user.aadhaar_name ? <Text style={styles.aadhaar}>Aadhaar name: {user.aadhaar_name}</Text> : null}

        <View style={styles.idRow}>
          <View>
            <Text style={font.small}>Zatrium ID</Text>
            <Text style={styles.id}>{zid}</Text>
          </View>
          <Pressable style={styles.copyBtn} onPress={copy} hitSlop={6}>
            <Ionicons name={copied ? 'checkmark' : 'copy-outline'} size={14} color={colors.navy} />
            <Text style={styles.copyText}>{copied ? 'Copied' : 'Copy'}</Text>
          </Pressable>
        </View>

        <Pressable style={[styles.item, styles.itemOn]} onPress={onClose}>
          <Text style={styles.itemText}>Profile</Text>
        </Pressable>
        {user.role === 'staff' && user.identity_status === 'verified' ? ( // shown only after KYC is complete
          <Pressable style={styles.item} onPress={linkAgency}>
            <Text style={styles.itemText}>Link Agency Partner</Text>
          </Pressable>
        ) : null}
        <Pressable style={styles.item} onPress={changePassword}>
          <Text style={styles.itemText}>Change password</Text>
        </Pressable>
        <Pressable style={[styles.item, styles.itemOn]} onPress={signOut}>
          <Text style={styles.itemText}>Log out</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  panel: {
    position: 'absolute',
    right: spacing.lg,
    width: 264,
    backgroundColor: '#fff',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#DCE6F2',
    padding: spacing.md,
    ...shadow,
    shadowOpacity: 0.15,
    elevation: 8,
  },
  name: { fontSize: 15, fontWeight: '700', color: colors.navy, paddingHorizontal: 8, paddingTop: 4 },
  aadhaar: { fontSize: 12, color: colors.muted, paddingHorizontal: 8, marginTop: 2 },
  idRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: spacing.md,
  },
  id: { fontSize: 16, fontWeight: '800', color: colors.navy, marginTop: 2 },
  copyBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4 },
  copyText: { fontSize: 13, color: colors.navy, fontWeight: '600' },
  item: { paddingHorizontal: 12, paddingVertical: 11, borderRadius: 10 },
  itemOn: { backgroundColor: '#E8F1FB' },
  itemText: { fontSize: 14, color: colors.navy, fontWeight: '600' },
});
