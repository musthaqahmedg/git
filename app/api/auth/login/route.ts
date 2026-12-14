import { NextRequest, NextResponse } from 'next/server';
import { sessionClient, getProfile, dashboardFor } from '@/lib/supabase/session';
import { getDict } from '@/lib/i18n/server';

export async function POST(req: NextRequest) {
  const t = await getDict();
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ error: t.err.fillLogin }, { status: 400 });
    }

    const supabase = await sessionClient();
    // Drop any old, stuck login in this browser before signing in fresh.
    await supabase.auth.signOut({ scope: 'local' }).catch(() => {});

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      if (error?.code === 'email_not_confirmed' || error?.message === 'Email not confirmed') {
        return NextResponse.json({ error: t.err.confirmEmail }, { status: 400 });
      }
      if (error?.code === 'invalid_credentials' || error?.message === 'Invalid login credentials') {
        return NextResponse.json({ error: t.err.wrongLogin }, { status: 400 });
      }
      console.error('Login failed:', error);
      return NextResponse.json(
        { error: t.err.serverBusy },
        { status: 503 }
      );
    }

    const profile = await getProfile(data.user.id);
    if (!profile) {
      await supabase.auth.signOut();
      return NextResponse.json(
        { error: t.err.oldAccount },
        { status: 400 }
      );
    }

    return NextResponse.json({ role: profile.user_type, redirect: dashboardFor(profile.user_type) });
  } catch {
    return NextResponse.json({ error: t.err.server }, { status: 500 });
  }
}
