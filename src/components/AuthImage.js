import React, { useEffect, useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../api/client';
import { API_BASE_URL } from '../config';
import { KEYS, getItem } from '../api/storage';

// Server images may be public, may need the login token, or may come from a host that rejects
// extra headers. Tries: 1) plain URL  2) URL with the token  3) download with the token and show it from memory.
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function toBase64(buf) {
  const bytes = new Uint8Array(buf);
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | ((bytes[i + 1] || 0) << 8) | (bytes[i + 2] || 0);
    out += B64[(n >> 18) & 63] + B64[(n >> 12) & 63] + (i + 1 < bytes.length ? B64[(n >> 6) & 63] : '=') + (i + 2 < bytes.length ? B64[n & 63] : '=');
  }
  return out;
}

// Candidate addresses: the URL as given, and the same path on our own API host
// (the backend may build media links with an internal or wrong host).
function candidates(uri) {
  const list = [uri];
  try {
    const m = uri.match(/^https?:\/\/[^/]+(\/.*)$/);
    if (m) {
      const alt = `${API_BASE_URL}${m[1]}`;
      if (alt !== uri) list.push(alt);
    }
  } catch (e) {
    // ignore
  }
  return list;
}

export default function AuthImage({ uri, fallbackUri, style, resizeMode = 'cover', placeholder, onFail }) {
  const [source, setSource] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    setFailed(false);
    if (!uri) {
      setSource(fallbackUri ? { uri: fallbackUri } : null);
      return undefined;
    }
    setSource(fallbackUri ? { uri: fallbackUri } : null); // show the local copy while the server one loads
    (async () => {
      const errors = [];
      const token = await getItem(KEYS.access);
      for (const url of candidates(uri)) {
        // 1) plain
        try {
          await Image.prefetch(url);
          if (alive) setSource({ uri: url });
          return;
        } catch (e) {
          errors.push(`plain ${url}: ${e?.message || 'failed'}`);
        }
        // 2) download with the login token and show it from memory
        try {
          const res = await api.get(url, { responseType: 'arraybuffer', baseURL: undefined, timeout: 30000 });
          const type = (res.headers?.['content-type'] || 'image/jpeg').split(';')[0];
          if (!/^image\//.test(type)) throw new Error(`not an image (${type})`);
          if (alive) setSource({ uri: `data:${type};base64,${toBase64(res.data)}` });
          return;
        } catch (e) {
          errors.push(`download ${url}: ${e?.response?.status || e?.message || 'failed'}${token ? '' : ' (no token)'}`);
        }
      }
      if (alive) {
        setFailed(!fallbackUri);
        if (onFail) onFail(errors.join('\n'));
      }
    })();
    return () => {
      alive = false;
    };
  }, [uri, fallbackUri]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!source) return placeholder || <View style={style} />;
  return <Image source={source} style={style} resizeMode={resizeMode} />;
}

// Full-screen preview with a close button (tap a photo to open it)
export function ImageViewer({ uri, fallbackUri, onClose }) {
  return (
    <Modal visible={!!uri} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        {uri ? <AuthImage uri={uri} fallbackUri={fallbackUri} style={styles.full} resizeMode="contain" /> : null}
        <Pressable style={styles.close} onPress={onClose} hitSlop={10}>
          <Ionicons name="close" size={22} color="#fff" />
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.92)', alignItems: 'center', justifyContent: 'center' },
  full: { width: '100%', height: '80%' },
  close: { position: 'absolute', top: 48, right: 20, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
});
