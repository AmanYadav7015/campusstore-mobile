import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { CampusColors as C } from '@/constants/campus';

type StateMessageProps = {
  kind: 'loading' | 'error' | 'empty';
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
};

// One reusable box for the loading / request-error / empty states, so every
// screen shows them the same way. Not-found has its own full-screen layout.
export default function StateMessage({ kind, title, message, actionLabel, onAction }: StateMessageProps) {
  const isError = kind === 'error';

  return (
    <View style={[styles.box, isError && styles.errorBox]} accessibilityLiveRegion="polite">
      {kind === 'loading' ? (
        <ActivityIndicator size="large" color={C.primary} />
      ) : (
        <Text style={styles.emoji}>{isError ? '⚠️' : '📦'}</Text>
      )}
      <Text style={[styles.title, isError && styles.errorTitle]}>{title}</Text>
      {!!message && <Text style={styles.message}>{message}</Text>}
      {!!actionLabel && !!onAction && (
        <Pressable
          style={({ pressed }) => [styles.button, isError && styles.errorButton, pressed && styles.pressed]}
          onPress={onAction}
          accessibilityRole="button"
        >
          <Text style={styles.buttonText}>{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    padding: 24,
    marginHorizontal: 16,
  },
  errorBox: {
    backgroundColor: C.dangerSoft,
    borderColor: '#FECACA',
  },
  emoji: {
    fontSize: 40,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: C.text,
    marginTop: 10,
    textAlign: 'center',
  },
  errorTitle: {
    color: C.danger,
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    color: C.textMuted,
    textAlign: 'center',
    marginTop: 6,
  },
  button: {
    marginTop: 16,
    backgroundColor: C.primary,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  errorButton: {
    backgroundColor: C.danger,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
  buttonText: {
    color: C.white,
    fontWeight: '700',
    fontSize: 14,
  },
});
