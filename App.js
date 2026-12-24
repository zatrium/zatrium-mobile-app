import React from 'react';
import { Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import RootNavigator from './src/navigation';
import { AlertHost } from './src/components/AppAlert';
import { TEST_MODE } from './src/config';

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="dark" />
        <RootNavigator />
        {TEST_MODE ? (
          <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: '#F59E0B', paddingVertical: 2 }}>
            <Text style={{ textAlign: 'center', fontSize: 10, fontWeight: '800', color: '#000' }}>TEST MODE · sample data, no SMS</Text>
          </View>
        ) : null}
        <AlertHost />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
