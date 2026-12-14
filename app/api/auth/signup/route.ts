import { NextRequest, NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase';
import { sessionClient, dashboardFor, UPI_PATTERN, type Role } from '@/lib/supabase/session';
import { getDict } from '@/lib/i18n/server';

export async function POST(req: NextRequest) {
  const t = await getDict();
  try {
    const { email, password, type, name, phone, upi_id } = await req.json();
    const role: Role = type === 'driver' ? 'driver' : 'customer';
    const cleanPhone = String(phone ?? '').replace(/\D/g, '').slice(-10);

    if (!email || !password || !name?.trim()) {
      return NextResponse.json({ error: t.err.fillSignup }, { status: 400 });
    }
    if (cleanPhone.length !== 10) {
      return NextResponse.json({ error: t.err.mobile10 }, { status: 400 });
    }
    const cleanUpi = role === 'driver' && upi_id ? String(upi_id).trim() : '';
    if (cleanUpi && !UPI_PATTERN.test(cleanUpi)) {
      return NextResponse.json({ error: t.err.badUpi }, { status: 400 });
    }

    const supabase = await sessionClient();
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error || !data.user) {
      const msg =
        error?.code === 'user_already_exists' || /already registered/i.test(error?.message ?? '')
          ? t.err.emailTaken
          : error?.code === 'weak_password'
            ? t.err.weakPassword
            : t.err.cantCreate;
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    const { error: profileError } = await supabaseServer().from('users').insert({
      auth_id: data.user.id,
      user_type: role,
      name: String(name).trim().slice(0, 80),
      phone: cleanPhone,
      email,
      upi_id: cleanUpi || null,
    });
    if (profileError) {
      const msg = profileError.message.includes('phone') ? t.err.phoneTaken : t.err.cantCreate;
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    // If email confirmation is off, the user is logged in straight away.
    return NextResponse.json(
      { loggedIn: Boolean(data.session), redirect: dashboardFor(role) },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: t.err.server }, { status: 500 });
  }
}
