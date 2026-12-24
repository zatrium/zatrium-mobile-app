import React, { useCallback } from 'react';
import { Text } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { EmptyState, ErrorState, Header, Loading, Screen } from '../../components';
import { StaffResultCard } from './SearchStaffScreen';
import { hirer } from '../../api/services';
import { errorMessage } from '../../api/client';
import { showAlert } from '../../components/AppAlert';
import useAsync from '../../utils/useAsync';
import { formatRange } from '../../utils/format';
import { colors, font, spacing } from '../../theme';

// Saved staff. Every entry is one staff member for one event.
export default function ShortlistScreen({ navigation }) {
  const { data, loading, error, reload, refreshing, refresh } = useAsync(() => hirer.getShortlist(), []);
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [])
  );

  const remove = async (x) => {
    try {
      await hirer.toggleShortlist(x.staff.id, x.event.id);
      reload();
    } catch (err) {
      showAlert('Could not remove', errorMessage(err));
    }
  };

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Header title="Shortlist" subtitle="Saved staff for your events" onBack={() => navigation.goBack()} />
      {loading && !data ? (
        <Loading />
      ) : error ? (
        <ErrorState onRetry={reload} />
      ) : (data || []).length === 0 ? (
        <EmptyState icon="bookmark-outline" title="Nothing shortlisted" text="Tap Shortlist on a staff card to save it for an event." />
      ) : (
        data.map((x) => (
          <React.Fragment key={x.id}>
            <Text style={{ ...font.small, color: colors.primary, fontWeight: '700', marginBottom: 6, marginLeft: 4 }}>
              {x.event.name} · {formatRange(x.event.date, x.event.days)}
            </Text>
            <StaffResultCard s={{ ...x.staff, shortlisted: true }} onShortlist={() => remove(x)} onView={() => navigation.navigate('StaffProfile', { staffId: x.staff.id, eventId: x.event.id })} />
          </React.Fragment>
        ))
      )}
    </Screen>
  );
}
