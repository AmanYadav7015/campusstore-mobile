import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import StateMessage from '@/components/StateMessage';
import { CampusColors as C } from '@/constants/campus';
import { classifyAuthError, toProfileView, type ProfileView } from '@/utils/profile';
import { supabase, SUPABASE_NOT_CONFIGURED } from '../../utils/supabase';

// One state at a time. `ready` is the only state that carries personal details,
// and every failure replaces it, so a previous user's data never lingers.
type ProfileState =
  | { status: 'loading' }
  | { status: 'no-client' }
  | { status: 'network-error'; message: string }
  | { status: 'invalid-session'; message: string }
  | { status: 'ready'; profile: ProfileView };

export default function ProfileScreen() {
  const router = useRouter();
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState<ProfileState>(
    supabase ? { status: 'loading' } : { status: 'no-client' },
  );

  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    // Switched off on unmount / re-run so a late response can't touch a closed screen.
    let active = true;

    const load = async () => {
      try {
        // 1) Is there a session on this device at all?
        const { data: sessionData, error: sessionError } = await client.auth.getSession();
        if (!active) return;
        if (sessionError) {
          setState(
            classifyAuthError(sessionError) === 'network'
              ? { status: 'network-error', message: sessionError.message }
              : { status: 'invalid-session', message: sessionError.message },
          );
          return;
        }
        if (!sessionData.session) {
          router.replace('/signup'); // guest: nothing private was ever rendered
          return;
        }

        // 2) A stored session isn't proof. getUser asks the Auth server who this is.
        const { data: userData, error: userError } = await client.auth.getUser();
        if (!active) return;
        if (userError || !userData.user) {
          const failure = classifyAuthError(userError);
          const message = userError?.message ?? 'Your session is no longer valid.';
          setState(
            failure === 'network'
              ? { status: 'network-error', message }
              : { status: 'invalid-session', message },
          );
          return;
        }
        setState({ status: 'ready', profile: toProfileView(userData.user) });
      } catch (err) {
        if (!active) return;
        setState({
          status: 'network-error',
          message: err instanceof Error ? err.message : 'Network request failed',
        });
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [reloadKey, router]);

  const retry = () => {
    setState({ status: 'loading' });
    setReloadKey((key) => key + 1);
  };

  if (state.status === 'ready') {
    const { profile } = state;
    return (
      <View style={styles.screen}>
        <StatusBar style="dark" />
        <Stack.Screen options={{ title: 'Profile' }} />
        <View style={styles.card}>
          <View style={styles.avatar} accessibilityLabel={`Initials ${profile.initials}`}>
            <Text style={styles.avatarText}>{profile.initials}</Text>
          </View>
          <Text style={styles.name}>{profile.name}</Text>
          <Text style={styles.email}>{profile.email}</Text>
          <View style={styles.divider} />
          <Text style={styles.label}>Member since</Text>
          <Text style={styles.value}>{profile.memberSince}</Text>
        </View>
        <Pressable
          style={({ pressed }) => [styles.homeButton, pressed && styles.pressed]}
          onPress={() => router.replace('/')}
          accessibilityRole="button"
        >
          <Text style={styles.homeText}>Back to Home</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.centerScreen}>
      <StatusBar style="dark" />
      <Stack.Screen options={{ title: 'Profile' }} />
      {state.status === 'loading' && <StateMessage kind="loading" title="Checking your session…" />}
      {state.status === 'no-client' && (
        <StateMessage kind="error" title="Can't check your account" message={SUPABASE_NOT_CONFIGURED} />
      )}
      {state.status === 'network-error' && (
        <StateMessage
          kind="error"
          title="Couldn't reach the server"
          message={state.message}
          actionLabel="Retry"
          onAction={retry}
        />
      )}
      {state.status === 'invalid-session' && (
        <StateMessage
          kind="error"
          title="Your session has expired"
          message="Please sign in again to see your profile."
          actionLabel="Sign In"
          onAction={() => router.replace('/signup')}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16, backgroundColor: C.background },
  centerScreen: { flex: 1, justifyContent: 'center', backgroundColor: C.background },
  card: {
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    padding: 24,
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: C.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 32, fontWeight: '900', color: C.white },
  name: { fontSize: 22, fontWeight: '900', color: C.text, marginTop: 14, textAlign: 'center' },
  email: { fontSize: 14, color: C.textMuted, marginTop: 4 },
  divider: { height: 1, alignSelf: 'stretch', backgroundColor: C.border, marginVertical: 18 },
  label: { fontSize: 12, fontWeight: '700', color: C.textMuted },
  value: { fontSize: 15, fontWeight: '700', color: C.text, marginTop: 2 },
  homeButton: {
    marginTop: 16,
    alignSelf: 'center',
    backgroundColor: C.primary,
    borderRadius: 12,
    paddingHorizontal: 22,
    paddingVertical: 12,
  },
  homeText: { color: C.white, fontWeight: '800', fontSize: 15 },
  pressed: { opacity: 0.9, transform: [{ scale: 0.97 }] },
});
