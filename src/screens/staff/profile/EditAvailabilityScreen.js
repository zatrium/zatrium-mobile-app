import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FormCard, Notice } from '../../../components/ProfileBits';
import FormScreen from '../../../components/FormScreen';
import { useAuth } from '../../../context/AuthContext';
import { formatDate, parseISODate, toISODate } from '../../../utils/format';
import { colors, font, spacing } from '../../../theme';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const COLS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']; // display order, Monday first
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']; // JS getDay() order
const jsDay = (col) => (col + 1) % 7; // MON column (0) -> getDay() 1 … SUN column (6) -> 0
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const sig = (weekly, off) => JSON.stringify([[...weekly].sort(), [...off].sort()]);

// ISO week number (the "WK" column)
function isoWeek(d) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const start = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t - start) / 86400000 + 1) / 7);
}

// Rows of the month grid, Monday first; each row = { week, monday, days[7] }
function buildMonth(year, month) {
  const lead = (new Date(year, month, 1).getDay() + 6) % 7;
  const dim = new Date(year, month + 1, 0).getDate();
  const rows = Math.ceil((lead + dim) / 7);
  return Array.from({ length: rows }, (_, r) => {
    const monday = new Date(year, month, 1 - lead + r * 7);
    return { week: isoWeek(monday), monday, days: Array.from({ length: 7 }, (_, c) => addDays(monday, c)) };
  });
}

// ['2026-11-28','2026-11-29','2026-12-02'] -> [['2026-11-28','2026-11-29'], ['2026-12-02']]
function groupRanges(isos) {
  const out = [];
  for (const iso of [...isos].sort()) {
    const last = out[out.length - 1];
    const prev = last && last[last.length - 1];
    if (prev && toISODate(addDays(parseISODate(prev), 1)) === iso) last.push(iso);
    else out.push([iso]);
  }
  return out;
}

function MiniBtn({ title, onPress, disabled }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} style={[styles.mini, disabled && { opacity: 0.45 }]}>
      <Text style={styles.miniText}>{title}</Text>
    </Pressable>
  );
}

// Availability calendar: tap a day to close it, a week number to close that week,
// a weekday name to close it every week. Stored as weekly_off [0..6, 0 = Sunday] + off_dates ['YYYY-MM-DD'].
export default function EditAvailabilityScreen({ navigation }) {
  const { user, updateProfile } = useAuth();
  const today = useMemo(() => new Date(), []);
  const todayISO = toISODate(today);

  // What is saved right now (past off-dates are dropped); "Restore previous rules" goes back to this
  const initial = useMemo(
    () => ({ weekly: [...(user.weekly_off || [])], off: (user.off_dates || []).filter((d) => d >= todayISO) }),
    []
  );
  const [weekly, setWeekly] = useState(initial.weekly);
  const [off, setOff] = useState(initial.off);
  const [cursor, setCursor] = useState({ y: today.getFullYear(), m: today.getMonth() });

  const rows = useMemo(() => buildMonth(cursor.y, cursor.m), [cursor]);
  const monthsAhead = (cursor.y - today.getFullYear()) * 12 + cursor.m - today.getMonth();
  const hasRules = weekly.length > 0 || off.length > 0;
  const changed = sig(weekly, off) !== sig(initial.weekly, initial.off);

  const goMonth = (delta) =>
    setCursor(({ y, m }) => {
      const t = new Date(y, m + delta, 1);
      return { y: t.getFullYear(), m: t.getMonth() };
    });

  const toggleDay = (d) => {
    const iso = toISODate(d);
    if (iso < todayISO || weekly.includes(d.getDay())) return;
    setOff((p) => (p.includes(iso) ? p.filter((x) => x !== iso) : [...p, iso]));
  };

  const toggleWeekRow = (row) => {
    const eligible = row.days.filter((d) => toISODate(d) >= todayISO && !weekly.includes(d.getDay())).map(toISODate);
    if (eligible.length === 0) return;
    const allClosed = eligible.every((iso) => off.includes(iso));
    setOff((p) => (allClosed ? p.filter((x) => !eligible.includes(x)) : [...new Set([...p, ...eligible])]));
  };

  const toggleWeekday = (col) => {
    const day = jsDay(col);
    if (weekly.includes(day)) {
      setWeekly((p) => p.filter((x) => x !== day));
    } else {
      setWeekly((p) => [...p, day]);
      setOff((p) => p.filter((iso) => parseISODate(iso).getDay() !== day)); // those dates are covered by the weekly rule now
    }
  };

  const save = () => updateProfile({ weekly_off: weekly, off_dates: off });

  const ranges = groupRanges(off);
  const weeklySorted = [...weekly].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));

  return (
    <FormScreen
      section="Availability"
      title="Availability calendar"
      subtitle="Mark your weekly off or other dates when you are not available for work. You will not get new booking requests for your off days. If you do not set your rules all future days are “open”"
      navigation={navigation}
      onSave={save}
    >
      <FormCard>
        <Notice>Tap a day to close it. Tap a week number to close that week. Tap a weekday to close it every week.</Notice>

        <View style={styles.monthRow}>
          <Pressable onPress={() => goMonth(-1)} disabled={monthsAhead <= 0} style={[styles.navBtn, monthsAhead <= 0 && { opacity: 0.35 }]}>
            <Ionicons name="chevron-back" size={16} color={colors.navy} />
          </Pressable>
          <Text style={styles.monthText}>
            {MONTHS[cursor.m]} {cursor.y}
          </Text>
          <Pressable onPress={() => goMonth(1)} disabled={monthsAhead >= 12} style={[styles.navBtn, monthsAhead >= 12 && { opacity: 0.35 }]}>
            <Ionicons name="chevron-forward" size={16} color={colors.navy} />
          </Pressable>
        </View>

        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { borderWidth: 1, borderColor: '#B7C6D9' }]} />
            <Text style={styles.legendText}>Open</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: colors.navy }]} />
            <Text style={styles.legendText}>Closed</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: '#C9D6E6' }]} />
            <Text style={styles.legendText}>Weekly off</Text>
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.wk}>
            <Text style={styles.colText}>WK</Text>
          </View>
          {COLS.map((c, i) => (
            <Pressable key={c} style={styles.cell} onPress={() => toggleWeekday(i)} hitSlop={{ top: 6, bottom: 6 }}>
              <Text style={[styles.colText, weekly.includes(jsDay(i)) && { color: colors.navy, fontWeight: '900' }]}>{c}</Text>
            </Pressable>
          ))}
        </View>

        {rows.map((row) => {
          const eligible = row.days.filter((d) => toISODate(d) >= todayISO && !weekly.includes(d.getDay())).map(toISODate);
          const weekClosed = eligible.length > 0 && eligible.every((iso) => off.includes(iso));
          return (
            <View key={toISODate(row.monday)} style={styles.row}>
              <Pressable style={styles.wk} onPress={() => toggleWeekRow(row)} disabled={eligible.length === 0}>
                <Text style={[styles.wkText, weekClosed && { color: colors.navy, fontWeight: '900' }]}>{row.week}</Text>
              </Pressable>
              {row.days.map((d, c) => {
                if (d.getMonth() !== cursor.m) return <View key={c} style={styles.cell} />;
                const iso = toISODate(d);
                const past = iso < todayISO;
                const isWeekly = weekly.includes(d.getDay());
                const isOff = off.includes(iso);
                return (
                  <Pressable key={c} style={styles.cell} onPress={() => toggleDay(d)} disabled={past || isWeekly}>
                    <View
                      style={[
                        styles.dayBox,
                        isWeekly && !past && { backgroundColor: '#C9D6E6' },
                        isOff && { backgroundColor: colors.navy },
                        iso === todayISO && styles.dayToday,
                      ]}
                    >
                      <Text style={[styles.dayText, past && { color: '#B8C4D2' }, isOff && { color: '#fff' }]}>{d.getDate()}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          );
        })}
      </FormCard>

      <FormCard>
        <View style={styles.rulesHead}>
          <Text style={styles.rulesTitle}>Calendar rules</Text>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            <MiniBtn
              title="Reset the calendar"
              disabled={!hasRules}
              onPress={() => {
                setWeekly([]);
                setOff([]);
              }}
            />
            <MiniBtn
              title="Restore previous rules"
              disabled={!changed}
              onPress={() => {
                setWeekly(initial.weekly);
                setOff(initial.off);
              }}
            />
          </View>
        </View>
        <View style={styles.rulesDivider} />

        {hasRules ? (
          <View>
            {weeklySorted.map((d) => (
              <View key={`w${d}`} style={styles.rule}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.ruleTitle}>Every {DAY_NAMES[d]}</Text>
                  <Text style={font.small}>Weekly off</Text>
                </View>
                <Pressable hitSlop={8} onPress={() => setWeekly((p) => p.filter((x) => x !== d))}>
                  <Ionicons name="close" size={18} color={colors.navy} />
                </Pressable>
              </View>
            ))}
            {ranges.map((r) => (
              <View key={r[0]} style={styles.rule}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.ruleTitle}>{r.length === 1 ? formatDate(r[0]) : `${formatDate(r[0])} – ${formatDate(r[r.length - 1])}`}</Text>
                  <Text style={font.small}>Closed</Text>
                </View>
                <Pressable hitSlop={8} onPress={() => setOff((p) => p.filter((x) => !r.includes(x)))}>
                  <Ionicons name="close" size={18} color={colors.navy} />
                </Pressable>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.empty}>
            <Text style={[font.small, { textAlign: 'center', lineHeight: 19 }]}>
              No calendar rules are set. You are open to work for all days. Tap on a date to mark it as a day off.
            </Text>
          </View>
        )}
      </FormCard>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.lg },
  monthText: { fontSize: 16, fontWeight: '700', color: colors.navy },
  navBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: '#D5E0EE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  legend: { flexDirection: 'row', gap: spacing.lg, marginTop: spacing.md, marginBottom: spacing.md, flexWrap: 'wrap' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendText: { fontSize: 12, color: colors.navy },
  dot: { width: 12, height: 12, borderRadius: 6 },
  row: { flexDirection: 'row', alignItems: 'center' },
  wk: { width: 30, height: 44, alignItems: 'center', justifyContent: 'center' },
  wkText: { fontSize: 12, color: colors.muted, fontWeight: '600' },
  cell: { flex: 1, height: 44, alignItems: 'center', justifyContent: 'center' },
  colText: { fontSize: 10.5, letterSpacing: 0.8, fontWeight: '700', color: colors.muted },
  dayBox: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  dayToday: { borderWidth: 1.5, borderColor: colors.navy },
  dayText: { fontSize: 14, fontWeight: '600', color: colors.navy },
  rulesHead: { gap: spacing.md },
  rulesTitle: { fontSize: 16, fontWeight: '800', color: colors.navy },
  rulesDivider: { height: 1, backgroundColor: '#E2E8F0', marginVertical: spacing.md },
  mini: {
    borderWidth: 1,
    borderColor: '#D5E0EE',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#fff',
  },
  miniText: { fontSize: 12.5, fontWeight: '600', color: colors.navy },
  rule: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#EEF2F7' },
  ruleTitle: { fontSize: 14, fontWeight: '700', color: colors.navy },
  empty: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#C5D3E4',
    borderRadius: 14,
    padding: spacing.lg,
    alignItems: 'center',
  },
});
