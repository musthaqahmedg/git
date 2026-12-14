import { NextResponse } from 'next/server';
import { currentAccount, type Role } from './session';
import { getDict } from '@/lib/i18n/server';

/** For API routes: returns the account, or a 401/403 response to send back. */
export async function requireRole(role: Role) {
  const t = await getDict();
  const account = await currentAccount();
  if (!account) {
    return { error: NextResponse.json({ error: t.err.loginToContinue }, { status: 401 }) };
  }
  if (account.profile.user_type !== role) {
    const msg = role === 'driver' ? t.err.workersOnly : t.err.customersOnly;
    return { error: NextResponse.json({ error: msg }, { status: 403 }) };
  }
  return { account };
}
