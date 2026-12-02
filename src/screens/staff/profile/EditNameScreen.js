import React, { useState } from 'react';
import { Alert } from 'react-native';
import { Input } from '../../../components';
import { FormCard } from '../../../components/ProfileBits';
import FormScreen from '../../../components/FormScreen';
import { useAuth } from '../../../context/AuthContext';

// Opened from the pencil on the profile card
export default function EditNameScreen({ navigation }) {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user.name || '');

  const save = async () => {
    if (name.trim().length < 2) {
      Alert.alert('Please enter your name');
      return false;
    }
    await updateProfile({ name: name.trim() });
  };

  return (
    <FormScreen section="Profile" title="Your name" subtitle="This is how hirers see you." navigation={navigation} onSave={save}>
      <FormCard>
        <Input label="Full name" value={name} onChangeText={setName} style={{ marginBottom: 0 }} />
      </FormCard>
    </FormScreen>
  );
}
