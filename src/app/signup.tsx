import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { CampusColors as C } from '@/constants/campus';
import { interpretAuthResponse, NETWORK_ERROR_MESSAGE } from '@/utils/auth-result';
import {
  validateAuthForm,
  type AuthFormErrors,
  type AuthMode,
} from '@/utils/auth-validation';
import { supabase, SUPABASE_NOT_CONFIGURED } from '../../utils/supabase';

export default function SignupScreen() {
  const router = useRouter();

  const [mode, setMode] = useState<AuthMode>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<AuthFormErrors>({});
  const [message, setMessage] = useState('');
  const [messageIsError, setMessageIsError] = useState(false);
  const [pending, setPending] = useState(false);
  // A ref blocks a second press in the same tick, before `pending` has re-rendered.
  const inFlight = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const emailRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const passwordRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const confirmRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const isSignup = mode === 'signup';

  // Switching mode clears the passwords and every error/message so nothing stale
  // (or secret) carries over between the two forms.
  const switchMode = (next: AuthMode) => {
    if (next === mode) return;
    setMode(next);
    setPassword('');
    setConfirmPassword('');
    setErrors({});
    setMessage('');
    setMessageIsError(false);
  };

  const showMessage = (text: string, isError: boolean) => {
    setMessage(text);
    setMessageIsError(isError);
  };

  const submit = async () => {
    if (inFlight.current) return; // duplicate press while a request is running
    showMessage('', false);
    const found = validateAuthForm(mode, { fullName, email, password, confirmPassword });
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    if (!supabase) {
      showMessage(SUPABASE_NOT_CONFIGURED, true);
      return;
    }
    const client = supabase;

    inFlight.current = true;
    setPending(true);
    try {
      // Name and email are trimmed; the password goes through exactly as typed.
      // Passwords are sent only to Supabase Auth, never stored in our own tables.
      const response = isSignup
        ? await client.auth.signUp({
            email: email.trim(),
            password,
            options: { data: { full_name: fullName.trim() } },
          })
        : await client.auth.signInWithPassword({ email: email.trim(), password });

      if (!mounted.current) return;
      const outcome = interpretAuthResponse(mode, response);

      if (outcome.kind === 'signed-in') {
        setPassword('');
        setConfirmPassword('');
        router.replace('/profile');
      } else {
        // 'error' and 'no-session' both stay on this screen; neither opens the profile.
        showMessage(outcome.message, outcome.kind === 'error');
      }
    } catch {
      if (mounted.current) showMessage(NETWORK_ERROR_MESSAGE, true);
    } finally {
      inFlight.current = false;
      if (mounted.current) setPending(false);
    }
  };

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="dark" />
      <Stack.Screen options={{ title: isSignup ? 'Create account' : 'Sign in', headerBackTitle: 'Back' }} />
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentInsetAdjustmentBehavior="automatic"
      >
        <View style={styles.card}>
          <Text style={styles.title}>{isSignup ? 'Join CampusStore' : 'Welcome back'}</Text>
          <Text style={styles.subtitle}>
            {isSignup ? 'Create an account to get started.' : 'Sign in to your account.'}
          </Text>

          <View style={styles.modeSwitch} accessibilityRole="tablist">
            {(['signin', 'signup'] as const).map((value) => (
              <Pressable
                key={value}
                style={[styles.modeButton, mode === value && styles.modeButtonActive]}
                onPress={() => switchMode(value)}
                accessibilityRole="tab"
                accessibilityState={{ selected: mode === value }}
              >
                <Text style={[styles.modeText, mode === value && styles.modeTextActive]}>
                  {value === 'signin' ? 'Sign in' : 'Sign up'}
                </Text>
              </Pressable>
            ))}
          </View>

          {isSignup && (
            <Field label="Full name" error={errors.fullName}>
              <TextInput
                style={[styles.input, !!errors.fullName && styles.inputError]}
                value={fullName}
                onChangeText={setFullName}
                placeholder="Aman Yadav"
                placeholderTextColor="#94A3B8"
                autoCapitalize="words"
                autoComplete="name"
                textContentType="name"
                returnKeyType="next"
                onSubmitEditing={() => emailRef.current?.focus()}
                accessibilityLabel="Full name"
              />
            </Field>
          )}

          <Field label="Email" error={errors.email}>
            <TextInput
              ref={emailRef}
              style={[styles.input, !!errors.email && styles.inputError]}
              value={email}
              onChangeText={setEmail}
              placeholder="you@college.edu"
              placeholderTextColor="#94A3B8"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
              accessibilityLabel="Email"
            />
          </Field>

          <Field label="Password" error={errors.password}>
            <TextInput
              ref={passwordRef}
              style={[styles.input, !!errors.password && styles.inputError]}
              value={password}
              onChangeText={setPassword}
              placeholder={isSignup ? 'At least 8 characters' : 'Your password'}
              placeholderTextColor="#94A3B8"
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              textContentType={isSignup ? 'newPassword' : 'password'}
              returnKeyType={isSignup ? 'next' : 'done'}
              onSubmitEditing={() => (isSignup ? confirmRef.current?.focus() : void submit())}
              accessibilityLabel="Password"
            />
          </Field>

          {isSignup && (
            <Field label="Confirm password" error={errors.confirmPassword}>
              <TextInput
                ref={confirmRef}
                style={[styles.input, !!errors.confirmPassword && styles.inputError]}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Repeat your password"
                placeholderTextColor="#94A3B8"
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="done"
                onSubmitEditing={() => void submit()}
                accessibilityLabel="Confirm password"
              />
            </Field>
          )}

          {!!message && (
            <Text
              style={[styles.message, messageIsError && styles.messageError]}
              accessibilityRole={messageIsError ? 'alert' : undefined}
              accessibilityLiveRegion="polite"
            >
              {message}
            </Text>
          )}

          <Pressable
            style={({ pressed }) => [styles.submit, (pressed || pending) && styles.pressed]}
            onPress={submit}
            disabled={pending}
            accessibilityRole="button"
            accessibilityState={{ disabled: pending, busy: pending }}
          >
            {pending ? (
              <View style={styles.pendingRow}>
                <ActivityIndicator color={C.white} />
                <Text style={styles.submitText}>{isSignup ? 'Creating account…' : 'Signing in…'}</Text>
              </View>
            ) : (
              <Text style={styles.submitText}>{isSignup ? 'Create account' : 'Sign in'}</Text>
            )}
          </Pressable>

          <Pressable onPress={goBack} style={styles.backLink} accessibilityRole="button">
            <Text style={styles.backText}>← Back</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
      {!!error && (
        <Text style={styles.error} accessibilityRole="alert" accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: C.background },
  content: { flexGrow: 1, padding: 16, justifyContent: 'center' },
  card: {
    backgroundColor: C.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    padding: 20,
  },
  title: { fontSize: 24, fontWeight: '900', color: C.text },
  subtitle: { fontSize: 14, color: C.textMuted, marginTop: 4, marginBottom: 16 },
  modeSwitch: {
    flexDirection: 'row',
    backgroundColor: C.primarySoft,
    borderRadius: 12,
    padding: 4,
    marginBottom: 8,
  },
  modeButton: { flex: 1, paddingVertical: 9, borderRadius: 9, alignItems: 'center' },
  modeButtonActive: { backgroundColor: C.primary },
  modeText: { fontSize: 14, fontWeight: '700', color: C.primary },
  modeTextActive: { color: C.white },
  field: { marginTop: 12 },
  label: { fontSize: 13, fontWeight: '700', color: C.text, marginBottom: 6 },
  input: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: C.border,
    backgroundColor: C.background,
    paddingHorizontal: 14,
    fontSize: 15,
    color: C.text,
  },
  inputError: { borderColor: C.danger, backgroundColor: C.dangerSoft },
  error: { fontSize: 12, color: C.danger, marginTop: 5, fontWeight: '600' },
  message: { fontSize: 13, color: C.green, fontWeight: '700', marginTop: 14 },
  messageError: { color: C.danger },
  pendingRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  submit: {
    marginTop: 18,
    backgroundColor: C.primary,
    borderRadius: 12,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.9, transform: [{ scale: 0.98 }] },
  submitText: { color: C.white, fontSize: 16, fontWeight: '800' },
  backLink: { alignSelf: 'center', marginTop: 14, padding: 8 },
  backText: { fontSize: 14, fontWeight: '700', color: C.primary },
});
