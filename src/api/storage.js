import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// SecureStore doesn't work on web, so fall back to memory
const mem = {};

export async function setItem(key, value) {
  if (Platform.OS === 'web') {
    mem[key] = value;
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

export async function getItem(key) {
  if (Platform.OS === 'web') return mem[key] ?? null;
  return SecureStore.getItemAsync(key);
}

export async function removeItem(key) {
  if (Platform.OS === 'web') {
    delete mem[key];
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export const KEYS = {
  access: 'zt_access',
  refresh: 'zt_refresh',
  user: 'zt_user',
};
