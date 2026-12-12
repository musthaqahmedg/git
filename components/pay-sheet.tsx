'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { toast } from 'sonner';
import { Sheet } from '@/components/ui/sheet';
import { Button, buttonStyles } from '@/components/ui/button';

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
      toast.success('UPI ID copied');
    } catch {
      toast.error('Could not copy. Select the UPI ID and copy it by hand.');
    }
  };

  return (
    <Sheet open={Boolean(target)} onClose={onClose} title={target ? `Pay ${target.name}` : 'Pay'}>
      {target && (
        <>
          <p className="type-wide text-3xl font-extrabold">{rupees(target.amount)}</p>

          {target.upi_id ? (
            <>
              <a href={link} className={buttonStyles({ size: 'lg', className: 'mt-4 w-full' })}>
                Open UPI app to pay
              </a>
              <p className="mt-2 text-center text-sm text-muted">Opens GPay, PhonePe, Paytm or BHIM on your phone.</p>

              <div className="mt-5 flex flex-col items-center gap-2 rounded-[var(--radius-board)] bg-leaf p-4">
                {qr ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={qr} alt={`UPI QR code to pay ${target.name}`} className="h-44 w-44 rounded-md bg-white p-1" />
                ) : (
                  <div className="skeleton h-44 w-44" />
                )}
                <p className="text-sm text-muted">On a laptop? Scan this with your phone&apos;s UPI app.</p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 rounded-[var(--radius-control)] border-2 border-line px-4 py-2">
                <span className="truncate font-semibold">{target.upi_id}</span>
                <Button variant="soft" size="sm" onClick={copy}>
                  Copy
                </Button>
              </div>
            </>
          ) : (
            <p className="mt-4 rounded-[var(--radius-board)] bg-turmeric-soft px-4 py-3">
              {target.name} hasn&apos;t added a UPI ID yet. Ask for it when you call, or pay in cash.
            </p>
          )}

          <p className="mt-4 text-sm text-muted">
            You pay {target.name} directly. NearHand doesn&apos;t handle this money, so check the name in your UPI
            app before you pay.
          </p>
        </>
      )}
    </Sheet>
  );
}
