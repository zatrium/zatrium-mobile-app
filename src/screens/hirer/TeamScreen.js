import React, { useCallback } from 'react';
import { Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Avatar, Button, Card, EmptyState, ErrorState, Header, InfoRow, Loading, Screen, SectionTitle } from '../../components';
import StickyFooter from '../../components/StickyFooter';
import { hirer } from '../../api/services';
import { errorMessage } from '../../api/client';
import { showAlert } from '../../components/AppAlert';
import useAsync from '../../utils/useAsync';
import { formatDate, formatRange } from '../../utils/format';
import { colors, font, spacing } from '../../theme';

const slotText = (slots) => {
  if (!slots.length) return 'No days selected';
  const times = `${slots[0].start_time}–${slots[0].end_time}`;
  return `${slots.map((s) => formatDate(s.date)).join(', ')} · ${times}`;
};

// The staff the hirer has picked for one event, before booking
export default function TeamScreen({ navigation, route }) {
  const { eventId } = route.params;
  const { data: team, loading, error, reload } = useAsync(() => hirer.getTeam(eventId), [eventId]);
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [])
  );

  const remove = (it) =>
    showAlert(`Remove ${it.name}?`, undefined, [
      { text: 'Keep', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await hirer.removeFromTeam({ eventId, slug: it.slug, roleCode: it.role.code, revision: team.revision });
            reload();
          } catch (e) {
            showAlert('Could not remove', errorMessage(e));
            reload();
          }
        },
      },
    ]);

  const clear = () =>
    showAlert('Clear this team?', 'All selected staff for this event will be removed.', [
      { text: 'Keep', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: async () => {
          try {
            await hirer.clearTeam({ eventId, revision: team.revision });
            navigation.goBack();
          } catch (e) {
            showAlert('Could not clear', errorMessage(e));
          }
        },
      },
    ]);

  const ready = team && team.items.length > 0 && team.is_complete;

  return (
    <Screen
      footer={
        team && team.items.length ? (
          <StickyFooter>
            <Button title="Review price and book" icon="arrow-forward" disabled={!ready} onPress={() => navigation.navigate('Checkout', { eventId })} />
            {!ready ? <Text style={[font.small, { textAlign: 'center', marginTop: 6 }]}>Choose days for every staff member to continue.</Text> : null}
          </StickyFooter>
        ) : null
      }
    >
      <Header title="Your team" onBack={() => navigation.goBack()} />
      {loading && !team ? (
        <Loading />
      ) : error ? (
        <ErrorState onRetry={reload} />
      ) : !team || team.items.length === 0 ? (
        <EmptyState icon="people-outline" title="No staff selected" text="Find staff and add them to your team." action={<Button title="Find staff" onPress={() => navigation.navigate('HirerTabs', { screen: 'Search', params: { eventId } })} />} />
      ) : (
        <>
          <Card style={{ backgroundColor: colors.primaryLight, borderColor: colors.primaryLight }}>
            <Text style={font.h3}>{team.event.name}</Text>
            <InfoRow icon="calendar-outline" text={formatRange(team.event.start_date, team.event.days)} />
            <InfoRow icon="location-outline" text={team.event.location} />
          </Card>

          <SectionTitle>Staff ({team.items.length})</SectionTitle>
          {team.items.map((it) => (
            <Card key={`${it.slug}-${it.role.code}`}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Avatar name={it.name} />
                <View style={{ flex: 1 }}>
                  <Text style={font.h3}>{it.name}</Text>
                  <Text style={font.small}>{it.role.name}</Text>
                </View>
                <Text onPress={() => remove(it)} style={{ color: colors.danger, fontWeight: '700' }}>
                  Remove
                </Text>
              </View>
              <Text style={[font.small, { marginTop: spacing.sm }]}>{slotText(it.slots)}</Text>
              {it.warnings.length ? <Text style={{ color: colors.warn, fontSize: 12, marginTop: 4 }}>{it.warnings.map((w) => (typeof w === 'string' ? w : w.message || w.code)).join(' · ')}</Text> : null}
            </Card>
          ))}

          <Button title="Add more staff" variant="outline" icon="add" onPress={() => navigation.navigate('HirerTabs', { screen: 'Search', params: { eventId } })} />
          <Text onPress={clear} style={{ color: colors.danger, fontWeight: '700', textAlign: 'center', padding: spacing.lg }}>
            Clear team
          </Text>
        </>
      )}
    </Screen>
  );
}
