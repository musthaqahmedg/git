import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase';
import { requireRole } from '@/lib/supabase/require';
import { contactsFor } from '@/lib/supabase/contacts';

const PUBLIC_FIELDS = 'id, service_type, location, pay, customer_name, status, description, bring, photos, created_at';

export async function GET() {
  const { account, error: denied } = await requireRole('driver');
  if (denied) return denied;

  const db = supabaseServer();
  const [open, mine] = await Promise.all([
    db.from('jobs').select(PUBLIC_FIELDS).eq('status', 'available').order('created_at', { ascending: false }),
    db
      .from('jobs')
      .select(`${PUBLIC_FIELDS}, customer_id, accepted_at, completed_at`)
      .eq('worker_id', account.user.id)
      .order('accepted_at', { ascending: false }),
  ]);

  if (open.error || mine.error) {
    return NextResponse.json({ error: (open.error ?? mine.error)!.message }, { status: 400 });
  }

  // Customer phone numbers are shared only on jobs this worker has accepted.
  const contacts = await contactsFor(mine.data.map((j) => j.customer_id));
  const myJobs = mine.data.map(({ customer_id, ...job }) => ({
    ...job,
    customer_phone: customer_id ? contacts[customer_id]?.phone ?? null : null,
  }));

  return NextResponse.json({ jobs: open.data, myJobs });
}
