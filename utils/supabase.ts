import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

// Expo inlines EXPO_PUBLIC_* variables into the app bundle at build time.
// They are NOT secrets: use only the project URL and the PUBLISHABLE key here.
// Never put the database password or a secret / service_role key in the app.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY;

// Missing configuration → null. Screens check for null and show a readable
// "Supabase is not configured" message instead of crashing.
// Session persistence (A19). On iOS/Android the Auth client stores its session in
// AsyncStorage through the SDK's own storage adapter and refreshes the token for us.
// On web the SDK already uses the browser's localStorage, so no adapter is passed.
// We never write tokens or passwords anywhere else, and we never keep our own
// "isLoggedIn" flag: the Auth client is the only source of truth for the session.
// NOTE: AsyncStorage is not encrypted. It is fine for this classroom app, but it is
// not a complete production security setup (that would use secure, hardware-backed storage).
export const supabase =
  url && key
    ? createClient(url, key, {
        auth: {
          ...(Platform.OS === 'web' ? {} : { storage: AsyncStorage }),
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false, // no OAuth/magic-link redirects in this app
        },
      })
    : null;

export const SUPABASE_NOT_CONFIGURED =
  'Supabase is not configured. Copy .env.example to .env, fill in your project URL and publishable key, then restart with "npx expo start -c".';
