import { supabaseServer } from '@/lib/supabase';

/** Name and phone for a set of login IDs, keyed by ID. */
export async function contactsFor(ids: (string | null)[]) {
  const unique = [...new Set(ids.filter((id): id is string => Boolean(id)))];
  if (unique.length === 0) return {} as Record<string, { name: string; phone: string | null; upi_id: string | null }>;
  const { data } = await supabaseServer()
    .from('users')
    .select('auth_id, name, phone, upi_id')
    .in('auth_id', unique);
  return Object.fromEntries((data ?? []).map((u) => [u.auth_id, { name: u.name, phone: u.phone, upi_id: u.upi_id }]));
}
