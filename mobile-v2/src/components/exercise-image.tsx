import { Image, useWindowDimensions, type ImageSourcePropType } from 'react-native';

import { space } from '@/lib/theme';

const RATIO = 550 / 1000; // height / width of the exercise pictures
const MAX_WIDTH = 520; // same cap as the web frame

/**
 * Technique picture drawn at an explicit size. Sizing it by percentage let the phone fall back to the
 * file's own pixel size, so only a cropped piece of the picture showed. `inset` is the horizontal space
 * around the picture (screen padding plus card padding).
 */
export function ExerciseImage({
  source,
  inset = space(8),
  topRadius = 0,
}: {
  source: ImageSourcePropType;
  inset?: number;
  topRadius?: number;
}) {
  const { width } = useWindowDimensions();
  const w = Math.max(160, Math.min(width, MAX_WIDTH) - inset);
  return (
    <Image
      source={source}
      resizeMode="contain"
      style={{
        width: w,
        height: Math.round(w * RATIO),
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: topRadius,
        borderTopRightRadius: topRadius,
      }}
    />
  );
}
