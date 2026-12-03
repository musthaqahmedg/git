import { redirect } from 'next/navigation';
import { currentAccount, dashboardFor } from '@/lib/supabase/session';

export const dynamic = 'force-dynamic';

export default async function DriverLayout({ children }: { children: React.ReactNode }) {
  const account = await currentAccount();
  if (!account) redirect('/auth?type=driver');
  if (account.profile.user_type !== 'driver') redirect(dashboardFor(account.profile.user_type));
  return <>{children}</>;
}
