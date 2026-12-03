import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase';
import { requireRole } from '@/lib/supabase/require';

export async function POST(req: Request) {
  const { account, error: denied } = await requireRole('driver');
  if (denied) return denied;

  try {
    const { jobId } = await req.json();
    if (!jobId) {
      return NextResponse.json({ error: 'Missing job.' }, { status: 400 });
    }

    // Only succeeds if the job is still open, so two workers can't take the same job.
    const { data, error } = await supabaseServer()
      .from('jobs')
      .update({ status: 'accepted', worker_id: account.user.id, accepted_at: new Date().toISOString() })
      .eq('id', jobId)
      .eq('status', 'available')
      .select('id')
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (!data) {
      return NextResponse.json({ error: 'Someone else already took this job.' }, { status: 409 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
