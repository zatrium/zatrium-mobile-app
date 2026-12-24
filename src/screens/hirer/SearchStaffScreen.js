import React, { useCallback, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Avatar, Button, Card, EmptyState, ErrorState, Header, Loading, Screen } from '../../components';
import AuthImage from '../../components/AuthImage';
import SelectField from '../../components/SelectField';
import { hirer } from '../../api/services';
import { errorMessage } from '../../api/client';
import { showAlert } from '../../components/AppAlert';
import { formatRange } from '../../utils/format';
import { colors, font, spacing } from '../../theme';

export function StaffResultCard({ s, actionTitle = 'View profile', onAction }) {
  return (
    <Card>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        {s.photo ? (
          <View style={{ width: 52, height: 52, borderRadius: 26, overflow: 'hidden', backgroundColor: colors.primaryLight }}>
            <AuthImage uri={s.photo} style={{ width: 52, height: 52 }} placeholder={<Avatar name={s.name} size={52} />} />
          </View>
        ) : (
          <Avatar name={s.name} size={52} />
        )}
        <View style={{ flex: 1 }}>
          <Text style={font.h3}>{s.name}</Text>
          <Text style={font.small} numberOfLines={2}>
            {s.roles.map((r) => r.name).join(' · ')}
          </Text>
          {s.locations.length ? (
            <Text style={[font.small, { marginTop: 2 }]} numberOfLines={1}>
              {s.locations.join(', ')}
            </Text>
          ) : null}
        </View>
      </View>
      <Button title={actionTitle} style={{ height: 42, marginTop: spacing.md }} onPress={onAction} />
    </Card>
  );
}

export default function SearchStaffScreen({ navigation, route }) {
  const replace = route.params?.replace || null; // { ref, itemRef, action }
  const [events, setEvents] = useState(null);
  const [roles, setRoles] = useState([]);
  const [eventId, setEventId] = useState(route.params?.eventId || null);
  const [roleCode, setRoleCode] = useState(route.params?.role || null);
  const [list, setList] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [more, setMore] = useState(false);
  const [error, setError] = useState(null);
  const [teams, setTeams] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    hirer.getRoles().then(setRoles).catch(() => {});
  }, []);

  useFocusEffect(
    useCallback(() => {
      const today = new Date().toISOString().slice(0, 10);
      hirer
        .getEvents()
        .then((ev) => setEvents(ev.filter((e) => !e.end_date || e.end_date >= today)))
        .catch((e) => {
          setEvents([]);
          setError(errorMessage(e));
        });
      if (!replace) hirer.getTeams().then(setTeams).catch(() => {});
    }, [replace])
  );

  useEffect(() => {
    if (route.params?.eventId) setEventId(route.params.eventId);
    if (route.params?.role) setRoleCode(route.params.role);
  }, [route.params?.eventId, route.params?.role]);

  const search = useCallback(async () => {
    if (!eventId || !roleCode) {
      setList(null);
      return;
    }
    setList(null);
    setError(null);
    setPage(1);
    try {
      const r = await hirer.searchStaff({ eventId, role: roleCode, page: 1 });
      setList(r.results);
      setHasMore(r.hasMore);
    } catch (e) {
      setError(errorMessage(e));
      setList([]);
    }
  }, [eventId, roleCode]);
  useEffect(() => {
    search();
  }, [search]);

  const loadMore = async () => {
    setMore(true);
    try {
      const r = await hirer.searchStaff({ eventId, role: roleCode, page: page + 1 });
      setList((prev) => [...prev, ...r.results]);
      setHasMore(r.hasMore);
      setPage(page + 1);
    } catch (e) {
      showAlert('Could not load more', errorMessage(e));
    } finally {
      setMore(false);
    }
  };

  const choose = (s) =>
    showAlert(`Select ${s.name}?`, 'This staff member will be offered the booking.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Select',
        onPress: async () => {
          setBusy(true);
          try {
            await hirer.replaceItem(replace.ref, replace.itemRef, s.slug, replace.action);
            navigation.replace('BookingDetail', { ref: replace.ref });
          } catch (e) {
            showAlert('Could not select', errorMessage(e));
          } finally {
            setBusy(false);
          }
        },
      },
    ]);

  const event = (events || []).find((e) => e.id === eventId);
  const team = teams.find((t) => t.event.id === eventId);

  return (
    <Screen>
      <Header
        title={replace ? 'Choose a replacement' : 'Find staff'}
        subtitle={replace ? 'Pick another staff member for this booking' : 'Choose an event and a role'}
        onBack={replace ? () => navigation.goBack() : undefined}
      />

      {events === null ? (
        <Loading />
      ) : (
        <>
          <SelectField
            label="Event"
            value={eventId}
            placeholder="Select event"
            disabled={!!replace}
            options={[...events, ...(eventId && !event ? [] : [])].map((e) => ({ key: e.id, label: e.name, sub: `${formatRange(e.start_date, e.days)} · ${e.location}` }))}
            onSelect={(k) => setEventId(k)}
            emptyText="No upcoming events"
          />
          <SelectField label="Role" value={roleCode} placeholder="Select role" disabled={!!replace} options={roles.map((r) => ({ key: r.code, label: r.name }))} onSelect={(k) => setRoleCode(k)} />

          {event ? (
            <Card style={{ backgroundColor: colors.primaryLight, borderColor: colors.primaryLight }}>
              <Text style={font.h3}>{event.name}</Text>
              <Text style={[font.small, { marginTop: 2 }]}>
                {formatRange(event.start_date, event.days)} · {event.location}
              </Text>
            </Card>
          ) : null}

          {team ? (
            <Card onPress={() => navigation.navigate('Team', { eventId })}>
              <Text style={font.h3}>Your team for this event</Text>
              <Text style={[font.small, { marginTop: 2 }]}>{team.count} staff selected. Tap to review and book.</Text>
            </Card>
          ) : null}

          <View style={{ height: spacing.sm }} />
          {!eventId || !roleCode ? (
            <EmptyState icon="people-outline" title="Select an event and a role" text="Matching staff will appear here." />
          ) : error ? (
            <ErrorState onRetry={search} />
          ) : list === null ? (
            <Loading />
          ) : list.length === 0 ? (
            <EmptyState icon="people-outline" title="No staff found" text="Try another role or event." />
          ) : (
            <>
              {list.map((s) => (
                <StaffResultCard
                  key={s.slug}
                  s={s}
                  actionTitle={replace ? 'Select' : 'View profile'}
                  onAction={() => (replace ? (busy ? null : choose(s)) : navigation.navigate('StaffProfile', { slug: s.slug, eventId, roleCode }))}
                />
              ))}
              {hasMore ? <Button title="Load more" variant="outline" loading={more} onPress={loadMore} /> : null}
            </>
          )}
        </>
      )}
    </Screen>
  );
}
