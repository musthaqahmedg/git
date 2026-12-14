'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useT } from '@/lib/i18n/client';

export function LogoutButton() {
  const router = useRouter();
  const t = useT();
  return (
    <Button
      variant="quiet"
      size="sm"
      className="shrink-0 whitespace-nowrap"
      onClick={async () => {
        await fetch('/api/auth/logout', { method: 'POST' });
        router.push('/');
        router.refresh();
      }}
    >
      {t.common.logout}
    </Button>
  );
}
