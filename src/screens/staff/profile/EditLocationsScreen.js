import React, { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { Chip } from '../../../components';
import { FormCard } from '../../../components/ProfileBits';
import FormScreen from '../../../components/FormScreen';
import { useAuth } from '../../../context/AuthContext';
import useCatalog from '../../../utils/useCatalog';

export default function EditLocationsScreen({ navigation }) {
  const { user, updateProfile } = useAuth();
  const [cities, setCities] = useState(user.work_locations || []);
  const { workCities, loading, failed } = useCatalog();

  const toggle = (c) => setCities((p) => (p.includes(c) ? p.filter((x) => x !== c) : [...p, c]));

  const save = async () => {
    if (cities.length === 0) {
      Alert.alert('Pick at least one city');
      return false;
    }
    await updateProfile({ work_locations: cities });
  };

  return (
    <FormScreen
      section="What you do"
      title="Location preference"
      subtitle="Cities where you are open to work for"
      navigation={navigation}
      onSave={save}
    >
      <FormCard>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {(loading || failed) && workCities.length === 0 ? (
            <Text>{loading ? 'Loading cities…' : 'Could not load the cities. Check your internet and try again.'}</Text>
          ) : null}
          {workCities.map((c) => (
            <Chip key={c} navy label={c} selected={cities.includes(c)} onPress={() => toggle(c)} />
          ))}
        </View>
      </FormCard>
    </FormScreen>
  );
}
