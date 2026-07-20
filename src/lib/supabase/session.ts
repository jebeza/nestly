import { supabase } from "./client";

// Every device needs one real (invisible) Supabase Auth session before it
// can touch any house data — that's the identity house_access/RLS checks
// against. There's still no login screen: this fires silently on startup,
// and the resulting session is persisted by supabase-js like any other.
let ready: Promise<void> | null = null;

export function ensureAnonSession(): Promise<void> {
  if (!ready) {
    ready = supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) {
        const { error } = await supabase.auth.signInAnonymously();
        if (error) throw error;
      }
    });
  }
  return ready;
}
