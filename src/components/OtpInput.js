import React, { useRef } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors } from '../theme';

// Six boxes that fill as the user types. One hidden TextInput does the real typing.
export default function OtpInput({ value, onChange, length = 6, error, autoFocus }) {
  const ref = useRef(null);
  const active = Math.min(value.length, length - 1);
  return (
    <View style={{ marginBottom: 12 }}>
      <Pressable onPress={() => ref.current?.focus()} style={styles.row}>
        {Array.from({ length }).map((_, i) => (
          <View key={i} style={[styles.box, i === active && styles.boxActive, !!error && { borderColor: colors.danger }]}>
            <Text style={styles.digit}>{value[i] || ''}</Text>
          </View>
        ))}
      </Pressable>
      <TextInput
        ref={ref}
        value={value}
        onChangeText={(v) => onChange(v.replace(/\D/g, '').slice(0, length))}
        keyboardType="number-pad"
        maxLength={length}
        autoFocus={autoFocus}
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        caretHidden
        style={styles.hidden}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  box: {
    flex: 1,
    height: 52,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#9DB4CC',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  boxActive: { borderColor: colors.navy, borderWidth: 2 },
  digit: { fontSize: 20, fontWeight: '700', color: colors.navy },
  hidden: { position: 'absolute', opacity: 0, width: 1, height: 1 },
  error: { color: colors.danger, fontSize: 12, marginTop: 8 },
});
