'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { toast } from 'sonner';
import { Sheet } from '@/components/ui/sheet';
import { Button, buttonStyles } from '@/components/ui/button';
import { useT } from '@/lib/i18n/client';

export interface PayTarget {
  name: string;
  upi_id: string | null;
  amount: number;
  note: string;
}

const rupees = (n: number) => `₹${Number(n).toLocaleString('en-IN')}`;

/** Standard UPI deep link. Opens GPay, PhonePe, Paytm or BHIM with the details filled in. */
function upiLink({ upi_id, name, amount, note }: PayTarget) {
  const q = new URLSearchParams({ pa: upi_id!, pn: name, am: String(amount), cu: 'INR', tn: note });
  return `upi://pay?${q.toString()}`;
}

export function PaySheet({ target, onClose }: { target: PayTarget | null; onClose: () => void }) {
  const t = useT();
  const [qr, setQr] = useState('');
  const link = target?.upi_id ? upiLink(target) : '';

  useEffect(() => {
    setQr('');
    if (!link) return;
    QRCode.toDataURL(link, { margin: 1, width: 360, color: { dark: '#12301b', light: '#ffffff' } })
      .then(setQr)
      .catch(() => setQr(''));
  }, [link]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(target!.upi_id!);
      toast.success(t.pay.copied);
    } catch {
      toast.error(t.pay.copyFail);
    }
  };

  return (
    <Sheet open={Boolean(target)} onClose={onClose} title={target ? t.pay.title(target.name) : ''}>
      {target && (
        <>
          <p className="type-wide text-3xl font-extrabold">{rupees(target.amount)}</p>

          {target.upi_id ? (
            <>
              <a href={link} className={buttonStyles({ size: 'lg', className: 'mt-4 w-full' })}>
                {t.pay.open}
              </a>
              <p className="mt-2 text-center text-sm text-muted">{t.pay.openHint}</p>

              <div className="mt-5 flex flex-col items-center gap-2 rounded-[var(--radius-board)] bg-leaf p-4">
                {qr ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={qr} alt={t.pay.qrAlt(target.name)} className="h-44 w-44 rounded-md bg-white p-1" />
                ) : (
                  <div className="skeleton h-44 w-44" />
                )}
                <p className="text-sm text-muted">{t.pay.qrHint}</p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 rounded-[var(--radius-control)] border-2 border-line px-4 py-2">
                <span className="truncate font-semibold">{target.upi_id}</span>
                <Button variant="soft" size="sm" onClick={copy}>
                  {t.common.copy}
                </Button>
              </div>
            </>
          ) : (
            <p className="mt-4 rounded-[var(--radius-board)] bg-turmeric-soft px-4 py-3">
              {t.pay.noUpi(target.name)}
            </p>
          )}

          <p className="mt-4 text-sm text-muted">
            {t.pay.disclaimer(target.name)}
          </p>
        </>
      )}
    </Sheet>
  );
}
