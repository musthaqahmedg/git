import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase';
import { requireRole } from '@/lib/supabase/require';
import { getDict } from '@/lib/i18n/server';

// The customer marks their own accepted job as done.
export async function POST(req: Request) {
  const { account, error: denied } = await requireRole('customer');
  if (denied) return denied;

  const t = await getDict();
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
    if (!data) return NextResponse.json({ error: t.err.notFinishable }, { status: 409 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: t.err.server }, { status: 500 });
  }
}
