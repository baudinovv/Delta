import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Card, IconButton, Loading } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import { useToken } from '@/lib/session';
import { colors, radius, space, type, webFrame } from '@/lib/theme';
import { getWorkout, hm, type Workout } from '@/lib/workouts';

export default function WorkoutSummaryScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const token = useToken();
  const { t, ex, locale } = useI18n();
  const [w, setW] = useState<Workout | null | undefined>(undefined);

  useEffect(() => {
    getWorkout(token, String(id ?? '')).then(setW);
  }, [token, id]);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (w === undefined) return <Loading />;

  const date = w ? new Date(w.end).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' }) : '';

  return (
    <SafeAreaView style={styles.screen} edges={Platform.OS === 'ios' ? ['bottom'] : ['top', 'bottom']}>
      <View style={[styles.head, webFrame]}>
        <View style={{ flex: 1 }}>
          <Text style={type.caption}>{date}</Text>
          <Text style={type.h1}>{w ? t('summary.title') : t('summary.notFound')}</Text>
        </View>
        <IconButton icon="close" label="close" onPress={close} />
      </View>

      {w && (
        <ScrollView contentContainerStyle={[styles.content, webFrame]}>
          <Card style={styles.hero}>
            <Ionicons name="checkmark-circle" size={44} color={colors.accentInk} />
            <Text style={styles.heroTime}>{hm((w.end - w.start) / 1000, t('unit.h'), t('unit.min'))}</Text>
            <Text style={styles.heroLabel}>{t('summary.duration')}</Text>
          </Card>

          <View style={styles.grid}>
            <Tile label={t('summary.sets')} value={String(w.sets)} />
            <Tile label={t('summary.reps')} value={String(w.reps)} />
            <Tile label={t('summary.volume')} value={`${w.vol}`} unit={t('common.kg')} />
            <Tile label={t('summary.kcal')} value={`≈ ${w.kcal}`} unit={t('common.kcal')} />
          </View>

          <Text style={type.caption}>{t('summary.exercises')}</Text>
          <Card style={{ paddingVertical: space(1) }}>
            {w.ex.map((e, i) => (
              <View key={e.n} style={[styles.exRow, i > 0 && styles.exBorder]}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={type.h3}>{ex(e.n)}</Text>
                  <Text style={type.small}>{t('summary.exLine', { s: e.s, w: e.t })}</Text>
                </View>
                {e.pr && (
                  <View style={styles.pr}>
                    <Ionicons name="trophy" size={13} color={colors.warn} />
                    <Text style={styles.prText}>{t('summary.record')}</Text>
                  </View>
                )}
                <Text style={[type.body, type.num, { fontWeight: '700' }]}>
                  {e.v} {t('common.kg')}
                </Text>
              </View>
            ))}
          </Card>

          <Button title={t('summary.done')} onPress={close} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function Tile({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <Card style={styles.tile}>
      <Text style={type.caption}>{label}</Text>
      <Text style={[type.h1, type.num]}>
        {value}
        {unit ? <Text style={[type.small, { fontSize: 14 }]}> {unit}</Text> : null}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  head: { flexDirection: 'row', alignItems: 'center', padding: space(4), paddingBottom: space(2) },
  content: { padding: space(4), paddingBottom: space(16), gap: space(3) },
  hero: { backgroundColor: colors.accent, alignItems: 'center', gap: space(1), paddingVertical: space(6) },
  heroTime: { fontSize: 36, fontWeight: '800', color: colors.accentInk, letterSpacing: -0.8 },
  heroLabel: { fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: 0.6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space(3) },
  tile: { width: '47.5%', flexGrow: 1, gap: space(1) },
  exRow: { flexDirection: 'row', alignItems: 'center', gap: space(3), paddingVertical: space(3) },
  exBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  pr: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.warnSoft,
    borderRadius: radius.pill,
    paddingHorizontal: space(2),
    paddingVertical: 3,
  },
  prText: { fontSize: 12, fontWeight: '700', color: colors.warn },
});
