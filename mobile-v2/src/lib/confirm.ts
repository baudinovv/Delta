import { Alert, Platform } from 'react-native';

/** Yes/no dialog that works on the phone and on web. Resolves true when the user confirms. */
export function confirmAsync(title: string, message: string, ok: string, cancel: string, destructive = false) {
  if (Platform.OS === 'web') return Promise.resolve(globalThis.confirm ? globalThis.confirm(`${title}\n${message}`) : true);
  return new Promise<boolean>((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: cancel, style: 'cancel', onPress: () => resolve(false) },
        { text: ok, style: destructive ? 'destructive' : 'default', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}
