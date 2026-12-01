import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card, Field, IconButton } from '@/components/ui';
import { CATEGORIES, EXERCISES, type Category } from '@/lib/exercises';
import { useI18n } from '@/lib/i18n';
import { colors, radius, space, type, webFrame } from '@/lib/theme';

export default function ExercisesScreen() {
  const { t, ex } = useI18n();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<Category | 'all'>('all');

  const query = q.trim().toLowerCase();
  const list = EXERCISES.filter(
    (e) =>
      (cat === 'all' || e.category === cat) &&
      (!query || `${e.name} ${ex(e.name)}`.toLowerCase().includes(query)),
  );

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <SafeAreaView style={styles.screen} edges={Platform.OS === 'ios' ? ['bottom'] : ['top', 'bottom']}>
      <View style={[styles.head, webFrame]}>
        <View style={{ flex: 1 }}>
          <Text style={type.caption}>{t('workout.libraryHint')}</Text>
          <Text style={type.h1}>{t('lib.title')}</Text>
        </View>
        <IconButton icon="close" label="close" onPress={close} />
      </View>

      <ScrollView contentContainerStyle={[styles.content, webFrame]} keyboardShouldPersistTaps="handled">
        <Field placeholder={t('lib.search')} value={q} onChangeText={setQ} maxLength={40} />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pills}>
          {(['all', ...CATEGORIES] as const).map((c) => (
            <Pressable
              key={c}
              accessibilityRole="radio"
              accessibilityState={{ selected: cat === c }}
              onPress={() => setCat(c)}
              style={[styles.pill, cat === c && styles.pillOn]}>
              <Text style={[styles.pillText, cat === c && { color: colors.accentInk }]}>
                {c === 'all' ? t('lib.all') : t(`cat.${c}`)}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {list.length === 0 && <Text style={[type.small, { textAlign: 'center' }]}>{t('lib.empty')}</Text>}

        {list.map((e) => (
          <Pressable
            key={e.id}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: e.id } })}
            style={({ pressed }) => pressed && { opacity: 0.8 }}>
            <Card style={{ padding: 0 }}>
              <Image source={e.image} style={styles.img} resizeMode="contain" />
              <View style={styles.cardBody}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={type.h3}>{ex(e.name)}</Text>
                  <Text style={type.small} numberOfLines={1}>
                    {t(`cat.${e.category}`)} · {e.primary.map((m) => t(`muscle.${m}`)).join(', ')}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.faint} />
              </View>
            </Card>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  head: { flexDirection: 'row', alignItems: 'center', padding: space(4), paddingBottom: space(2) },
  content: { padding: space(4), paddingBottom: space(16), gap: space(3) },
  pills: { gap: space(2), paddingVertical: space(1) },
  pill: {
    paddingHorizontal: space(4),
    paddingVertical: space(2.5),
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pillOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  pillText: { fontSize: 14, fontWeight: '700', color: colors.text },
  img: {
    width: '100%',
    aspectRatio: 1000 / 550,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
  },
  cardBody: { flexDirection: 'row', alignItems: 'center', gap: space(2), padding: space(4) },
});
