import { NextRequest, NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase';
import { sessionClient, dashboardFor, UPI_PATTERN, type Role } from '@/lib/supabase/session';

export async function POST(req: NextRequest) {
  try {
    const { email, password, type, name, phone, upi_id } = await req.json();
    const role: Role = type === 'driver' ? 'driver' : 'customer';
    const cleanPhone = String(phone ?? '').replace(/\D/g, '').slice(-10);

    if (!email || !password || !name?.trim()) {
      return NextResponse.json({ error: 'Fill in your name, email and password.' }, { status: 400 });
    }
    if (cleanPhone.length !== 10) {
      return NextResponse.json({ error: 'Enter a 10-digit mobile number.' }, { status: 400 });
    }
    const cleanUpi = role === 'driver' && upi_id ? String(upi_id).trim() : '';
    if (cleanUpi && !UPI_PATTERN.test(cleanUpi)) {
      return NextResponse.json({ error: 'That UPI ID doesn\'t look right. It should look like name@bank.' }, { status: 400 });
    }

    const supabase = await sessionClient();
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error || !data.user) {
      return NextResponse.json({ error: error?.message ?? 'Could not create the account.' }, { status: 400 });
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
      const msg = profileError.message.includes('phone')
        ? 'That mobile number is already used by another account.'
        : profileError.message;
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    // If email confirmation is off, the user is logged in straight away.
    return NextResponse.json(
      { loggedIn: Boolean(data.session), redirect: dashboardFor(role) },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
