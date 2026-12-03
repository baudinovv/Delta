import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ExerciseImage } from '@/components/exercise-image';
import { Button, Card, IconButton } from '@/components/ui';
import { exerciseById, type Muscle } from '@/lib/exercises';
import { useI18n } from '@/lib/i18n';
import { colors, radius, space, type, webFrame } from '@/lib/theme';

const PRIMARY = '#E5484D';
const SECONDARY = '#F59E0B';

export default function ExerciseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, ex, lang } = useI18n();
  const e = exerciseById(String(id));

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const addToWorkout = () => {
    if (!e) return;
    try {
      router.dismissAll();
    } catch {
      // already at the root
    }
    router.navigate({ pathname: '/workout', params: { add: e.name } });
  };

  return (
    // opened as a normal screen (not a sheet), so it needs the top safe area on every platform
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <View style={[styles.head, webFrame]}>
        <IconButton icon="chevron-back" label="back" onPress={close} />
        <Text style={[type.h2, { flex: 1 }]} numberOfLines={1}>
          {e ? ex(e.name) : ''}
        </Text>
      </View>

      {e && (
        <ScrollView contentContainerStyle={[styles.content, webFrame]}>
          <Card style={{ padding: 0, overflow: 'hidden' }}>
            <ExerciseImage source={e.image} inset={space(8)} />
          </Card>
          <Text style={[type.small, { fontSize: 13 }]}>{t('lib.imgNote')}</Text>

          <View style={styles.tags}>
            <Tag icon="body-outline" label={t(`cat.${e.category}`)} />
            <Tag icon="barbell-outline" label={t(`eq.${e.equipment}`)} />
          </View>

          <Card style={{ gap: space(3) }}>
            <Text style={type.h3}>{t('lib.muscles')}</Text>
            <MuscleRow label={t('lib.primary')} color={PRIMARY} muscles={e.primary} />
            {e.secondary.length > 0 && <MuscleRow label={t('lib.secondary')} color={SECONDARY} muscles={e.secondary} />}
          </Card>

          <Card style={{ gap: space(3) }}>
            <Text style={type.h3}>{t('lib.technique')}</Text>
            {e.steps[lang].map((s, i) => (
              <View key={i} style={styles.step}>
                <View style={styles.stepNum}>
                  <Text style={styles.stepNumText}>{i + 1}</Text>
                </View>
                <Text style={[type.body, { flex: 1 }]}>{s}</Text>
              </View>
            ))}
          </Card>

          <Card style={{ gap: space(3) }}>
            <Text style={type.h3}>{t('lib.mistakes')}</Text>
            {e.mistakes[lang].map((m, i) => (
              <View key={i} style={styles.step}>
                <Ionicons name="close-circle" size={20} color={colors.danger} style={{ marginTop: 1 }} />
                <Text style={[type.body, { flex: 1 }]}>{m}</Text>
              </View>
            ))}
          </Card>

          <Button title={t('lib.add')} icon="add" onPress={addToWorkout} />
        </ScrollView>
      )}
    </SafeAreaView>
  );

  function MuscleRow({ label, color, muscles }: { label: string; color: string; muscles: Muscle[] }) {
    return (
      <View style={{ gap: space(2) }}>
        <View style={styles.legend}>
          <View style={[styles.dot, { backgroundColor: color }]} />
          <Text style={type.caption}>{label}</Text>
        </View>
        <View style={styles.tags}>
          {muscles.map((m) => (
            <View key={m} style={[styles.muscle, { backgroundColor: `${color}1F` }]}>
              <Text style={styles.muscleText}>{t(`muscle.${m}`)}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  }
}

function Tag({ icon, label }: { icon: 'body-outline' | 'barbell-outline'; label: string }) {
  return (
    <View style={styles.tag}>
      <Ionicons name={icon} size={15} color={colors.muted} />
      <Text style={styles.tagText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  head: { flexDirection: 'row', alignItems: 'center', gap: space(3), padding: space(4), paddingBottom: space(2) },
  content: { padding: space(4), paddingBottom: space(16), gap: space(3) },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: space(2) },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: space(3),
    paddingVertical: space(1.5),
    borderWidth: 1,
    borderColor: colors.border,
  },
  tagText: { fontSize: 13, fontWeight: '600', color: colors.text },
  legend: { flexDirection: 'row', alignItems: 'center', gap: space(2) },
  dot: { width: 10, height: 10, borderRadius: 5 },
  muscle: { borderRadius: radius.pill, paddingHorizontal: space(3), paddingVertical: space(1.5) },
  muscleText: { fontSize: 14, fontWeight: '600', color: colors.text },
  step: { flexDirection: 'row', gap: space(3), alignItems: 'flex-start' },
  stepNum: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepNumText: { color: colors.accentInk, fontSize: 13, fontWeight: '800' },
});
