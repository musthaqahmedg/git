import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase';
import { requireRole } from '@/lib/supabase/require';

// The customer marks their own accepted job as done.
export async function POST(req: Request) {
  const { account, error: denied } = await requireRole('customer');
  if (denied) return denied;

  try {
    const { jobId } = await req.json();
    const { data, error } = await supabaseServer()
      .from('jobs')
      .update({ status: 'completed', completed_at: new Date().toISOString() })
      .eq('id', jobId)
      .eq('customer_id', account.user.id)
      .eq('status', 'accepted')
      .select('id')
      .maybeSingle();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    if (!data) return NextResponse.json({ error: 'This job is not waiting to be finished.' }, { status: 409 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
