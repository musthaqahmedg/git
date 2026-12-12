import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { supabaseServer } from '@/lib/supabase';

export type Role = 'customer' | 'driver';

export interface Profile {
  auth_id: string;
  user_type: Role;
  name: string;
  phone: string | null;
  email: string | null;
  upi_id: string | null;
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const publishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

/** Supabase client tied to the visitor's login cookies (server only). */
export async function sessionClient() {
  const cookieStore = await cookies();
  return createServerClient(url, publishableKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (toSet) => {
        try {
          toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component, where cookies are read-only. The proxy refreshes them.
        }
      },
    },
  });
}

export async function getProfile(authId: string): Promise<Profile | null> {
  const { data } = await supabaseServer()
    .from('users')
    .select('auth_id, user_type, name, phone, email, upi_id')
    .eq('auth_id', authId)
    .maybeSingle();
  return (data as Profile) ?? null;
}

/** The logged-in user and their profile, or null. */
export async function currentAccount() {
  const supabase = await sessionClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const profile = await getProfile(data.user.id);
  if (!profile) return null;
  return { user: data.user, profile };
}

/** name@bank style UPI IDs, e.g. ravi@okaxis or 9876543210@ybl */
export const UPI_PATTERN = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/;

export const dashboardFor = (role: Role) =>
  role === 'driver' ? '/driver/dashboard' : '/customer/dashboard';
