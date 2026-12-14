import { createClient } from '@supabase/supabase-js';

// Expo inlines EXPO_PUBLIC_* variables into the app bundle at build time.
// They are NOT secrets: use only the project URL and the PUBLISHABLE key here.
// Never put the database password or a secret / service_role key in the app.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY;

// Missing configuration → null. Screens check for null and show a readable
// "Supabase is not configured" message instead of crashing.
export const supabase =
  url && key
    ? createClient(url, key, {
        // CampusStore has no login yet, so there is no session to store.
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;

export const SUPABASE_NOT_CONFIGURED =
  'Supabase is not configured. Copy .env.example to .env, fill in your project URL and publishable key, then restart with "npx expo start -c".';
