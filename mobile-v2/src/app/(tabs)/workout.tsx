import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button, Card, ErrorText, Field, Loading, Screen, SectionTitle } from '@/components/ui';
import { api, type LoggedSet, type PrefillRow } from '@/lib/api';
import { confirmAsync } from '@/lib/confirm';
import { findExercise } from '@/lib/exercises';
import { errorText, useI18n } from '@/lib/i18n';
import { programs, type ProgramDay } from '@/lib/programs';
import { useToken } from '@/lib/session';
import { colors, radius, space, type } from '@/lib/theme';
import { clock, discardWorkout, finishWorkout, getActive, sessionSets, startWorkout, type Active } from '@/lib/workouts';

type Draft = { weight: string; reps: string };

const toDraft = (r: PrefillRow): Draft => ({
  weight: r.weightKg != null ? String(r.weightKg) : '',
  reps: r.reps != null ? String(r.reps) : '',
});

const parseNum = (s: string) => {
  const n = Number(s.replace(',', '.'));
  return s.trim() === '' || Number.isNaN(n) ? null : n;
};

export default function WorkoutScreen() {
  const token = useToken();
  const { t, ex, lang } = useI18n();
  const ru = lang === 'ru';
  const [programIndex, setProgramIndex] = useState(0);
  const [dayIndex, setDayIndex] = useState(0);
  // A chosen program day: its exercises are shown with a target of sets x reps.
  const [plan, setPlan] = useState<{ name: string; day: ProgramDay } | null>(null);
  const [rows, setRows] = useState<PrefillRow[]>([]);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [todaySets, setTodaySets] = useState<LoggedSet[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingExercise, setSavingExercise] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [newExercise, setNewExercise] = useState('');
  const router = useRouter();
  const { add } = useLocalSearchParams<{ add?: string }>();
  const [active, setActive] = useState<Active | null>(null);
  const [now, setNow] = useState(Date.now());
  const [busy, setBusy] = useState(false);
  // Exercises added from the library: kept here so a reload from the server doesn't drop them.
  const extra = useRef<PrefillRow[]>([]);

  const load = useCallback(async () => {
    try {
      const data = await api.today(token);
      const merged = [
        ...data.rows,
        ...extra.current.filter((e) => !data.rows.some((r) => r.exercise.toLowerCase() === e.exercise.toLowerCase())),
      ];
      setRows(merged);
      setDrafts((previous) => ({ ...Object.fromEntries(merged.map((r) => [r.exercise, toDraft(r)])), ...previous }));
      setTodaySets(data.todaySets);
      setActive(await getActive(token));
      setError(null);
    } catch (e) {
      setError(errorText(e, t));
    } finally {
      setLoading(false);
    }
  }, [token, t]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const setDraft = (exercise: string, patch: Partial<Draft>) =>
    setDrafts((d) => ({ ...d, [exercise]: { ...d[exercise], ...patch } }));

  const step = (exercise: string, field: keyof Draft, delta: number) => {
    const current = parseNum(drafts[exercise]?.[field] ?? '') ?? 0;
    const next = Math.max(0, Math.round((current + delta) * 100) / 100);
    setDraft(exercise, { [field]: String(next) });
  };

  const save = async (exercise: string) => {
    const d = drafts[exercise];
    const weight = parseNum(d.weight);
    const reps = parseNum(d.reps);
    if (weight == null || reps == null) return;
    setSavingExercise(exercise);
    try {
      if (!active) {
        // Logging a set without pressing Start begins the workout automatically.
        setActive(await startWorkout(token, todaySets));
        setNow(Date.now());
      }
      await api.logSet(token, exercise, weight, reps);
      await load();
    } catch (e) {
      setError(errorText(e, t));
    } finally {
      setSavingExercise(null);
    }
  };

  const remove = async (id: string) => {
    try {
      await api.deleteSet(token, id);
      await load();
    } catch (e) {
      setError(errorText(e, t));
    }
  };

  const addNamed = (raw: string) => {
    const name = raw.trim().replace(/\s+/g, ' ');
    if (!name) return;
    const row: PrefillRow = { exercise: name, hint: 'new' };
    if (!extra.current.some((e) => e.exercise.toLowerCase() === name.toLowerCase())) extra.current.push(row);
    setRows((r) => (r.some((x) => x.exercise.toLowerCase() === name.toLowerCase()) ? r : [...r, row]));
    setDrafts((d) => (d[name] ? d : { ...d, [name]: toDraft(row) }));
  };

  const addExercise = () => {
    addNamed(newExercise);
    setNewExercise('');
  };

  // "Add to workout" in the library opens this tab with ?add=<exercise>.
  useEffect(() => {
    if (!add) return;
    addNamed(String(add));
    router.setParams({ add: '' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [add]);

  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [active]);

  const start = async () => {
    setActive(await startWorkout(token, todaySets));
    setNow(Date.now());
  };

  const finish = async () => {
    if (!active || busy) return;
    const mine = sessionSets(active, todaySets);
    if (mine.length === 0) {
      if (await confirmAsync(t('workout.finishTitle'), t('workout.finishEmpty'), t('workout.finishNoSave'), t('workout.cancel'), true)) {
        await discardWorkout(token);
        setActive(null);
        setPlan(null);
      }
      return;
    }
    if (!(await confirmAsync(t('workout.finishTitle'), t('workout.finishMsg'), t('workout.finish'), t('workout.cancel')))) return;
    setBusy(true);
    try {
      const me = await api.me(token).catch(() => null);
      const w = await finishWorkout(token, active, mine, me?.weightKg);
      setActive(null);
        setPlan(null);
      router.push({ pathname: '/workout-summary', params: { id: w.id } });
    } finally {
      setBusy(false);
    }
  };

  const sameName = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
  const visibleRows: PrefillRow[] = plan
    ? [
        ...plan.day.exercises.map(
          (target) => rows.find((r) => sameName(r.exercise, target.exercise)) ?? { exercise: target.exercise, hint: 'new' },
        ),
        // exercises the user added by hand stay visible next to the plan
        ...rows.filter(
          (r) =>
            extra.current.some((e) => sameName(e.exercise, r.exercise)) &&
            !plan.day.exercises.some((target) => sameName(target.exercise, r.exercise)),
        ),
      ]
    : rows;

  const startProgram = async () => {
    const program = programs[programIndex];
    const day = program.days[dayIndex];
    setPlan({ name: program.name, day });
    setDrafts((previous) => {
      const next = { ...previous };
      for (const target of day.exercises) {
        const row = rows.find((r) => sameName(r.exercise, target.exercise));
        const name = row?.exercise ?? target.exercise;
        next[name] = {
          weight: previous[name]?.weight || (row?.weightKg != null ? String(row.weightKg) : ''),
          reps: String(target.reps),
        };
      }
      return next;
    });
    // starting a program day also starts the workout timer
    if (!active) await start();
  };

  if (loading) return <Loading />;

  const volume = todaySets.reduce((s, x) => s + x.weightKg * x.reps, 0);
  const mine = active ? sessionSets(active, todaySets) : [];
  const mineVolume = mine.reduce((s, x) => s + x.weightKg * x.reps, 0);
  const setsBy = (exercise: string) => todaySets.filter((s) => s.exercise.toLowerCase() === exercise.toLowerCase());

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen
        title={t('workout.title')}
        onRefresh={load}
        right={
          <View style={styles.todayStats}>
            <Text style={[type.h2, type.num]}>{todaySets.length}</Text>
            <Text style={[type.small, { fontSize: 12 }]}>{t('workout.sets')}</Text>
            <View style={styles.divider} />
            <Text style={[type.h2, type.num]}>{Math.round(volume)}</Text>
            <Text style={[type.small, { fontSize: 12 }]}>{t('common.kg')}</Text>
          </View>
        }>
        <ErrorText message={error} />

        {active ? (
          <Card style={styles.live}>
            <View style={styles.liveTop}>
              <View style={styles.liveDot} />
              <Text style={styles.liveLabel}>{t('workout.inProgress')}</Text>
            </View>
            <Text style={styles.liveClock}>{clock(now - active.start)}</Text>
            <View style={styles.liveStats}>
              <View>
                <Text style={styles.liveNum}>{mine.length}</Text>
                <Text style={styles.liveSub}>{t('workout.sets')}</Text>
              </View>
              <View>
                <Text style={styles.liveNum}>{Math.round(mineVolume)}</Text>
                <Text style={styles.liveSub}>{t('common.kg')}</Text>
              </View>
            </View>
            <Button title={t('workout.finish')} icon="stop" variant="secondary" onPress={finish} loading={busy} />
          </Card>
        ) : (
          <Card style={{ gap: space(3) }}>
            <Text style={type.h2}>{t('workout.ready')}</Text>
            <Text style={type.small}>{t('workout.readyHint')}</Text>
            <Button title={t('workout.start')} icon="play" onPress={start} />
          </Card>
        )}

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/exercises')}
          style={({ pressed }) => pressed && { opacity: 0.8 }}>
          <Card style={styles.libCard}>
            <Ionicons name="book-outline" size={22} color={colors.accent} />
            <View style={{ flex: 1 }}>
              <Text style={type.h3}>{t('workout.library')}</Text>
              <Text style={type.small}>{t('workout.libraryHint')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.faint} />
          </Card>
        </Pressable>

        <SectionTitle>{ru ? 'Готовые программы' : 'Workout programs'}</SectionTitle>
        <Card style={{ gap: space(3) }}>
          {programs.map((program, index) => (
            <Pressable
              key={program.name}
              accessibilityRole="button"
              accessibilityState={{ selected: programIndex === index }}
              onPress={() => {
                setProgramIndex(index);
                setDayIndex(0);
              }}
              style={[styles.programOption, programIndex === index && styles.programSelected]}>
              <Text style={type.h3}>{program.name}</Text>
              <Text style={type.small}>{ru ? program.ru : program.description}</Text>
            </Pressable>
          ))}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(2) }}>
            {programs[programIndex].days.map((day, index) => (
              <Button
                key={day.name}
                title={ru ? day.ru : day.name}
                size="md"
                variant={dayIndex === index ? 'primary' : 'secondary'}
                onPress={() => setDayIndex(index)}
              />
            ))}
          </View>
          <Text style={type.small}>
            {programs[programIndex].days[dayIndex].exercises
              .map((target) => `${ex(target.exercise)} · ${target.sets} × ${target.reps}`)
              .join('\n')}
          </Text>
          <Button
            title={ru ? 'Начать тренировку по программе' : 'Start program workout'}
            icon="play"
            onPress={startProgram}
            disabled={savingExercise !== null}
          />
          <Text style={type.small}>
            {ru
              ? 'Начни с лёгкого веса, соблюдай технику и отдыхай 1–2 минуты между подходами.'
              : 'Start with light weights, use good form and rest 1–2 minutes between sets.'}
          </Text>
        </Card>
        {plan && (
          <Card style={{ gap: space(2) }}>
            <Text style={type.h2}>
              {plan.name} · {ru ? plan.day.ru : plan.day.name}
            </Text>
            <Text style={type.small}>
              {ru ? 'Подходы за сегодня' : 'Sets logged today'}:{' '}
              {plan.day.exercises.reduce((sum, target) => sum + Math.min(target.sets, setsBy(target.exercise).length), 0)} /{' '}
              {plan.day.exercises.reduce((sum, target) => sum + target.sets, 0)}
            </Text>
            <Button
              title={ru ? 'Вернуться к обычной тренировке' : 'Back to regular workout'}
              variant="secondary"
              onPress={() => setPlan(null)}
              disabled={savingExercise !== null}
            />
          </Card>
        )}

        {visibleRows.map((r) => {
          const d = drafts[r.exercise] ?? { weight: '', reps: '' };
          const weight = parseNum(d.weight);
          const reps = parseNum(d.reps);
          const needsReps = weight != null && reps == null;
          const isNew = r.hint != null;
          const done = setsBy(r.exercise);
          const known = findExercise(r.exercise);
          const target = plan?.day.exercises.find((item) => sameName(item.exercise, r.exercise));
          return (
            <Card key={r.exercise} style={{ gap: space(3) }}>
              <View style={styles.rowHeader}>
                {known && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t('lib.technique')}
                    onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: known.id } })}>
                    <Image source={known.image} style={styles.thumb} resizeMode="contain" />
                  </Pressable>
                )}
                <Text style={[type.h2, { flex: 1 }]}>{ex(r.exercise)}</Text>
                {!isNew && (
                  <View style={styles.lastPill}>
                    <Ionicons name="time-outline" size={12} color={colors.muted} />
                    <Text style={[type.small, type.num, { fontSize: 12 }]}>
                      {r.weightKg} × {r.reps}
                    </Text>
                  </View>
                )}
              </View>
              {target && (
                <Text style={type.small}>
                  {ru ? 'План' : 'Target'}: {target.sets} × {target.reps} · {Math.min(done.length, target.sets)}/{target.sets}{' '}
                  {done.length >= target.sets ? '✓' : ''}
                </Text>
              )}
              {isNew && <Text style={type.small}>{t('workout.new')}</Text>}

              {done.length > 0 && (
                <View style={styles.doneRow}>
                  {done.map((s, i) => (
                    <View key={s.id} style={styles.donePill}>
                      <Text style={styles.doneText}>
                        {i + 1}. {s.weightKg}×{s.reps}
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              <View style={styles.inputs}>
                <Stepper
                  label={t('common.kg')}
                  value={d.weight}
                  onChange={(v) => setDraft(r.exercise, { weight: v })}
                  onMinus={() => step(r.exercise, 'weight', -2.5)}
                  onPlus={() => step(r.exercise, 'weight', 2.5)}
                  decimal
                />
                <Stepper
                  label={t('workout.reps')}
                  value={d.reps}
                  onChange={(v) => setDraft(r.exercise, { reps: v })}
                  onMinus={() => step(r.exercise, 'reps', -1)}
                  onPlus={() => step(r.exercise, 'reps', 1)}
                />
              </View>

              {needsReps && <Text style={styles.flag}>{t('workout.enterReps')}</Text>}

              <Button
                title={t('workout.saveSet')}
                icon="checkmark"
                onPress={() => save(r.exercise)}
                disabled={weight == null || reps == null || reps < 1}
                loading={savingExercise === r.exercise}
              />
            </Card>
          );
        })}

        <Card style={{ gap: space(3) }}>
          <Text style={type.h3}>{t('workout.add')}</Text>
          <View style={{ flexDirection: 'row', gap: space(2) }}>
            <Field
              placeholder={t('workout.addPlaceholder')}
              value={newExercise}
              onChangeText={setNewExercise}
              onSubmitEditing={addExercise}
              maxLength={60}
            />
            <Button title={t('workout.addBtn')} icon="add" variant="secondary" onPress={addExercise} disabled={!newExercise.trim()} />
          </View>
        </Card>

        <SectionTitle>{t('workout.today')}</SectionTitle>
        {todaySets.length === 0 ? (
          <Text style={type.small}>{t('workout.noSets')}</Text>
        ) : (
          <Card style={{ paddingVertical: space(1) }}>
            {todaySets.map((s, i) => (
              <View key={s.id} style={[styles.loggedRow, i > 0 && styles.loggedBorder]}>
                <Text style={[type.body, { flex: 1 }]}>{ex(s.exercise)}</Text>
                <Text style={[type.body, type.num, { fontWeight: '700' }]}>
                  {s.weightKg} {t('common.kg')} × {s.reps}
                </Text>
                <Pressable accessibilityRole="button" onPress={() => remove(s.id)} hitSlop={12}>
                  <Text style={styles.undo}>{t('workout.undo')}</Text>
                </Pressable>
              </View>
            ))}
          </Card>
        )}
      </Screen>
    </KeyboardAvoidingView>
  );
}

function Stepper(props: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  onMinus: () => void;
  onPlus: () => void;
  decimal?: boolean;
}) {
  return (
    <View style={{ flex: 1, gap: space(1.5) }}>
      <View style={styles.stepper}>
        <Pressable accessibilityLabel={`- ${props.label}`} onPress={props.onMinus} style={styles.stepBtn} hitSlop={4}>
          <Ionicons name="remove" size={20} color={colors.text} />
        </Pressable>
        <TextInput
          style={styles.input}
          value={props.value}
          onChangeText={props.onChange}
          keyboardType={props.decimal ? 'decimal-pad' : 'number-pad'}
          placeholder="–"
          placeholderTextColor={colors.faint}
          selectTextOnFocus
        />
        <Pressable accessibilityLabel={`+ ${props.label}`} onPress={props.onPlus} style={styles.stepBtn} hitSlop={4}>
          <Ionicons name="add" size={20} color={colors.text} />
        </Pressable>
      </View>
      <Text style={styles.unit}>{props.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  todayStats: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: space(1),
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: space(3),
    paddingVertical: space(2),
  },
  divider: { width: 1, height: 16, backgroundColor: colors.border, marginHorizontal: space(1.5) },
  live: { backgroundColor: colors.accent, gap: space(3) },
  liveTop: { flexDirection: 'row', alignItems: 'center', gap: space(2) },
  liveDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: '#FF5C5C' },
  liveLabel: { fontSize: 12, fontWeight: '700', letterSpacing: 0.6, textTransform: 'uppercase', color: 'rgba(255,255,255,0.7)' },
  liveClock: { fontSize: 46, fontWeight: '800', letterSpacing: -1, color: colors.accentInk, fontVariant: ['tabular-nums'] },
  liveStats: { flexDirection: 'row', gap: space(8) },
  liveNum: { fontSize: 24, fontWeight: '800', color: colors.accentInk, fontVariant: ['tabular-nums'] },
  liveSub: { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.7)' },
  programOption: { padding: space(3), gap: space(1), borderWidth: 1, borderColor: colors.border, borderRadius: radius.md },
  programSelected: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  libCard: { flexDirection: 'row', alignItems: 'center', gap: space(3) },
  thumb: {
    width: 96,
    height: 53,
    borderRadius: radius.sm,
    backgroundColor: '#FFFFFF',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  rowHeader: { flexDirection: 'row', alignItems: 'center', gap: space(2) },
  lastPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surface2,
    borderRadius: radius.pill,
    paddingHorizontal: space(2.5),
    paddingVertical: space(1),
  },
  doneRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space(1.5) },
  donePill: {
    backgroundColor: colors.accentSoft,
    borderRadius: radius.pill,
    paddingHorizontal: space(2.5),
    paddingVertical: space(1),
  },
  doneText: { color: colors.accent, fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'] },
  inputs: { flexDirection: 'row', gap: space(3) },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface2,
    borderRadius: radius.md,
    padding: 4,
  },
  stepBtn: {
    width: 40,
    height: 46,
    borderRadius: radius.sm,
    backgroundColor: colors.surface3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    minWidth: 0,
    height: 46,
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    color: colors.text,
    fontVariant: ['tabular-nums'],
  },
  unit: { textAlign: 'center', fontSize: 12, color: colors.muted, fontWeight: '600' },
  flag: {
    color: colors.warn,
    backgroundColor: colors.warnSoft,
    padding: space(2.5),
    borderRadius: radius.sm,
    fontWeight: '600',
    overflow: 'hidden',
  },
  loggedRow: { flexDirection: 'row', alignItems: 'center', gap: space(3), paddingVertical: space(3) },
  loggedBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  undo: { fontSize: 14, color: colors.accent, fontWeight: '700' },
});
