import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase';
import { requireRole } from '@/lib/supabase/require';
import { UPI_PATTERN } from '@/lib/supabase/session';
import { getDict } from '@/lib/i18n/server';

export async function GET() {
  const { account, error: denied } = await requireRole('driver');
  if (denied) return denied;
  return NextResponse.json({ name: account.profile.name, upi_id: account.profile.upi_id });
}

export async function POST(req: Request) {
  const { account, error: denied } = await requireRole('driver');
  if (denied) return denied;

  const t = await getDict();
  try {
    const { upi_id } = await req.json();
    const clean = String(upi_id ?? '').trim();
    if (!UPI_PATTERN.test(clean)) {
      return NextResponse.json({ error: t.err.badUpi }, { status: 400 });
    }
    const { error } = await supabaseServer().from('users').update({ upi_id: clean }).eq('auth_id', account.user.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ upi_id: clean });
  } catch {
    return NextResponse.json({ error: t.err.server }, { status: 500 });
  }
}
