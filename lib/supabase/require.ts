import { NextResponse } from 'next/server';
import { currentAccount, type Role } from './session';

/** For API routes: returns the account, or a 401/403 response to send back. */
export async function requireRole(role: Role) {
  const account = await currentAccount();
  if (!account) {
    return { error: NextResponse.json({ error: 'Log in to continue.' }, { status: 401 }) };
  }
  if (account.profile.user_type !== role) {
    const msg =
      role === 'driver' ? 'Only worker accounts can do this.' : 'Only customer accounts can do this.';
    return { error: NextResponse.json({ error: msg }, { status: 403 }) };
  }
  return { account };
}
