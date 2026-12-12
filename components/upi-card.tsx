'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

const UPI_PATTERN = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/;

/** Lets a worker add or change the UPI ID customers pay them on. */
export function UpiCard() {
  const [upi, setUpi] = useState<string | null | undefined>(undefined);
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/profile/upi', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setUpi(d?.upi_id ?? null))
      .catch(() => setUpi(null));
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = value.trim();
    if (!UPI_PATTERN.test(clean)) {
      setError('It should look like name@bank, for example ravi@okaxis or 9876543210@ybl.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const res = await fetch('/api/profile/upi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ upi_id: clean }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error);
      setUpi(data.upi_id);
      setEditing(false);
      toast.success('UPI ID saved', { description: 'Customers can now pay you directly.' });
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : 'Could not save. Try again.');
    } finally {
      setSaving(false);
    }
  };

  if (upi === undefined) return <div className="skeleton mt-6 h-12 w-full" />;

  if (upi && !editing) {
    return (
      <p className="mt-6 text-sm text-muted">
        Customers pay you on <span className="font-semibold text-ink">{upi}</span>.{' '}
        <button
          type="button"
          onClick={() => {
            setValue(upi);
            setEditing(true);
          }}
          className="font-semibold text-paddy underline underline-offset-4"
        >
          Change
        </button>
      </p>
    );
  }

  return (
    <form onSubmit={save} className="mt-6 rounded-[var(--radius-board)] bg-turmeric-soft p-4">
      <label className="block">
        <span className="font-bold">{upi ? 'Change your UPI ID' : 'Add your UPI ID to get paid'}</span>
        <span className="mt-1 block text-sm text-muted">
          Customers pay you straight into this, through GPay, PhonePe or any UPI app.
        </span>
        <div className="mt-3 flex gap-2">
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="ravi@okaxis"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className="h-11 min-w-0 flex-1 rounded-[var(--radius-control)] border-2 border-line bg-white px-3 outline-none focus:border-paddy"
          />
          <Button type="submit" loading={saving}>
            Save
          </Button>
        </div>
      </label>
      {error && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
    </form>
  );
}
