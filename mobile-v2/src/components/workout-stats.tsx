import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BarChart } from '@/components/charts';
import { Card } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import { useToken } from '@/lib/session';
import { colors, space, type } from '@/lib/theme';
import { hm, listWorkouts, workoutStats, type Workout } from '@/lib/workouts';

/** Statistics of finished workouts (kept on this device): totals, a volume chart and the latest sessions. */
export function WorkoutStats() {
  const token = useToken();
  const router = useRouter();
  const { t, locale } = useI18n();
  const [ws, setWs] = useState<Workout[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      listWorkouts(token).then(setWs);
    }, [token]),
  );

  if (ws === null) return null;

  if (ws.length === 0) {
    return (
      <Card style={styles.empty}>
        <Ionicons name="timer-outline" size={32} color={colors.accent} />
        <Text style={[type.body, { textAlign: 'center', color: colors.muted }]}>{t('stats.empty')}</Text>
      </Card>
    );
  }

  const s = workoutStats(ws);
  const lastSeven = ws.slice(0, 7).reverse();
  const num = (n: number) => Math.round(n).toLocaleString(locale);
  const kfmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(Math.round(n)));
  const day = (w: Workout) => new Date(w.end).toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' });

  return (
    <View style={{ gap: space(3) }}>
      <Text style={type.caption}>{t('stats.title')}</Text>

      <View style={styles.grid}>
        <Tile label={t('stats.week')} value={String(s.week)} />
        <Tile label={t('stats.total')} value={String(s.total)} />
        <Tile label={t('stats.avg')} value={hm(s.avgSec, t('unit.h'), t('unit.min'))} small />
        <Tile label={t('stats.time')} value={hm(s.totalSec, t('unit.h'), t('unit.min'))} small />
      </View>
      <Card style={{ gap: space(1) }}>
        <Text style={type.caption}>{t('stats.volume')}</Text>
        <Text style={[type.h1, type.num]}>
          {num(s.totalVol)} <Text style={[type.small, { fontSize: 14 }]}>{t('common.kg')}</Text>
        </Text>
      </Card>

      {lastSeven.length > 1 && (
        <Card style={{ gap: space(3) }}>
          <Text style={type.small}>{t('stats.chart')}</Text>
          <BarChart
            values={lastSeven.map((w) => w.vol)}
            labels={lastSeven.map((w) => String(new Date(w.end).getDate()))}
            height={110}
            format={kfmt}
          />
        </Card>
      )}

      <Text style={type.caption}>{t('stats.recent')}</Text>
      <Card style={{ paddingVertical: space(1) }}>
        {ws.slice(0, 5).map((w, i) => (
          <Pressable
            key={w.id}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/workout-summary', params: { id: w.id } })}
            style={[styles.row, i > 0 && styles.rowBorder]}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={type.h3}>{day(w)}</Text>
              <Text style={type.small}>
                {w.sets} {t('summary.sets').toLowerCase()} · {num(w.vol)} {t('common.kg')}
              </Text>
            </View>
            <Text style={[type.body, type.num, { fontWeight: '700' }]}>
              {hm((w.end - w.start) / 1000, t('unit.h'), t('unit.min'))}
            </Text>
            <Ionicons name="chevron-forward" size={18} color={colors.faint} />
          </Pressable>
        ))}
      </Card>
    </View>
  );
}

function Tile({ label, value, small }: { label: string; value: string; small?: boolean }) {
  return (
    <Card style={styles.tile}>
      <Text style={type.caption}>{label}</Text>
      <Text style={[small ? type.h2 : type.h1, type.num]}>{value}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: 'center', gap: space(3), paddingVertical: space(6) },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space(3) },
  tile: { width: '47.5%', flexGrow: 1, gap: space(1) },
  row: { flexDirection: 'row', alignItems: 'center', gap: space(3), paddingVertical: space(3) },
  rowBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
});
