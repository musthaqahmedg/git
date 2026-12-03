import { redirect } from 'next/navigation';
import { currentAccount, dashboardFor } from '@/lib/supabase/session';

export const dynamic = 'force-dynamic';

export default async function CustomerLayout({ children }: { children: React.ReactNode }) {
  const account = await currentAccount();
  if (!account) redirect('/auth?type=customer');
  if (account.profile.user_type !== 'customer') redirect(dashboardFor(account.profile.user_type));
  return <>{children}</>;
}
