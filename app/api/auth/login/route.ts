import { NextRequest, NextResponse } from 'next/server';
import { sessionClient, getProfile, dashboardFor } from '@/lib/supabase/session';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ error: 'Enter your email and password.' }, { status: 400 });
    }

    const supabase = await sessionClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      const msg =
        error?.message === 'Email not confirmed'
          ? 'Confirm your email first. Check your inbox for the link.'
          : 'Wrong email or password.';
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    const profile = await getProfile(data.user.id);
    if (!profile) {
      await supabase.auth.signOut();
      return NextResponse.json(
        { error: 'This account was made before customer and worker accounts. Create a new account.' },
        { status: 400 }
      );
    }

    return NextResponse.json({ role: profile.user_type, redirect: dashboardFor(profile.user_type) });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
