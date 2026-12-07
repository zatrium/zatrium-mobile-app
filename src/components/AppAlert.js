import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../theme';

// Branded replacement for Alert.alert (same call: showAlert(title, message, buttons)).
// <AlertHost /> is mounted once in App.js.
let push = null;
const queue = [];

export function showAlert(title, message, buttons, options = {}) {
  const item = { title, message, buttons: buttons && buttons.length ? buttons : [{ text: 'OK' }], tone: options.tone };
  if (push) push(item);
  else queue.push(item);
}

const BAD = /could not|couldn't|failed|error|invalid|too (large|short|long)|not added|wrong/i;
const WARN = /pending|permission|complete kyc|check your|remove|still|first|pick at least|not available/i;

function toneOf(item) {
  if (item.tone) return item.tone;
  if (item.buttons.some((b) => b.style === 'destructive')) return 'warn';
  if (BAD.test(item.title || '')) return 'error';
  if (WARN.test(item.title || '')) return 'warn';
  return 'info';
}

const TONES = {
  error: { icon: 'close-circle', fg: colors.danger, bg: colors.dangerBg },
  warn: { icon: 'alert-circle', fg: colors.warn, bg: colors.warnBg },
  info: { icon: 'information-circle', fg: colors.navy, bg: colors.navyLight },
  success: { icon: 'checkmark-circle', fg: colors.success, bg: colors.successBg },
};

export function AlertHost() {
  const [current, setCurrent] = useState(null);

  useEffect(() => {
    push = (item) => setCurrent((c) => (c ? (queue.push(item), c) : item));
    if (queue.length) setCurrent(queue.shift());
    return () => {
      push = null;
    };
  }, []);

  const close = (btn) => {
    setCurrent(queue.length ? queue.shift() : null);
    if (btn?.onPress) setTimeout(() => btn.onPress(), 0);
  };

  if (!current) return null;
  const tone = TONES[toneOf(current)];
  const buttons = current.buttons;
  const cancel = buttons.find((b) => b.style === 'cancel');
  const stacked = buttons.length > 2;

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={() => close(cancel)}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={[styles.iconWrap, { backgroundColor: tone.bg }]}>
            <Ionicons name={tone.icon} size={30} color={tone.fg} />
          </View>
          <Text style={styles.title}>{current.title}</Text>
          {current.message ? <Text style={styles.message}>{current.message}</Text> : null}

          <View style={[styles.buttons, stacked && { flexDirection: 'column' }]}>
            {buttons.map((b, i) => {
              const isCancel = b.style === 'cancel';
              const destructive = b.style === 'destructive';
              const primary = !isCancel && (buttons.length === 1 || i === buttons.length - 1 || destructive);
              return (
                <Pressable
                  key={`${b.text}-${i}`}
                  onPress={() => close(b)}
                  style={({ pressed }) => [
                    styles.btn,
                    stacked ? { flex: 0 } : { flex: 1 },
                    primary && { backgroundColor: destructive ? colors.danger : colors.navy, borderColor: destructive ? colors.danger : colors.navy },
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  <Text style={[styles.btnText, primary && { color: '#fff' }]}>{b.text}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  card: { width: '100%', maxWidth: 380, backgroundColor: '#fff', borderRadius: 20, padding: spacing.xl, alignItems: 'center' },
  iconWrap: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  title: { fontSize: 18, fontWeight: '800', color: colors.navy, textAlign: 'center' },
  message: { fontSize: 14, color: colors.muted, textAlign: 'center', lineHeight: 21, marginTop: 8 },
  buttons: { flexDirection: 'row', gap: 10, marginTop: spacing.xl, alignSelf: 'stretch' },
  btn: {
    height: 46,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: '#D5E0EE',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  btnText: { fontSize: 14.5, fontWeight: '700', color: colors.navy },
});
