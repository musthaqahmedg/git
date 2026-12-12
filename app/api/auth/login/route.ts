import { NextRequest, NextResponse } from 'next/server';
import { sessionClient, getProfile, dashboardFor } from '@/lib/supabase/session';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ error: 'Enter your email and password.' }, { status: 400 });
    }

    const supabase = await sessionClient();
    // Drop any old, stuck login in this browser before signing in fresh.
    await supabase.auth.signOut({ scope: 'local' }).catch(() => {});

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      if (error?.code === 'email_not_confirmed' || error?.message === 'Email not confirmed') {
        return NextResponse.json({ error: 'Confirm your email first. Check your inbox for the link.' }, { status: 400 });
      }
      if (error?.code === 'invalid_credentials' || error?.message === 'Invalid login credentials') {
        return NextResponse.json({ error: 'Wrong email or password.' }, { status: 400 });
      }
      console.error('Login failed:', error);
      return NextResponse.json(
        { error: "Couldn't reach the server. Wait a few seconds and try again." },
        { status: 503 }
      );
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
