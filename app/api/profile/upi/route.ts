import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase';
import { requireRole } from '@/lib/supabase/require';
import { UPI_PATTERN } from '@/lib/supabase/session';

export async function GET() {
  const { account, error: denied } = await requireRole('driver');
  if (denied) return denied;
  return NextResponse.json({ name: account.profile.name, upi_id: account.profile.upi_id });
}

export async function POST(req: Request) {
  const { account, error: denied } = await requireRole('driver');
  if (denied) return denied;

  try {
    const { upi_id } = await req.json();
    const clean = String(upi_id ?? '').trim();
    if (!UPI_PATTERN.test(clean)) {
      return NextResponse.json({ error: "That UPI ID doesn't look right. It should look like name@bank." }, { status: 400 });
    }
    const { error } = await supabaseServer().from('users').update({ upi_id: clean }).eq('auth_id', account.user.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ upi_id: clean });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
