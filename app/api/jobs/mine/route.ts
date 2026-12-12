import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase';
import { requireRole } from '@/lib/supabase/require';
import { contactsFor } from '@/lib/supabase/contacts';

export async function GET() {
  const { account, error: denied } = await requireRole('customer');
  if (denied) return denied;

  const { data, error } = await supabaseServer()
    .from('jobs')
    .select('id, service_type, location, pay, status, description, bring, photos, created_at, worker_id, accepted_at, completed_at')
    .eq('customer_id', account.user.id)
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  // The worker's name and phone are shown once they accept.
  const contacts = await contactsFor(data.map((j) => j.worker_id));
  const jobs = data.map(({ worker_id, ...job }) => ({
    ...job,
    worker: worker_id ? contacts[worker_id] ?? null : null,
  }));

  return NextResponse.json({ name: account.profile.name, jobs });
}
