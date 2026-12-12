'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button, buttonStyles } from '@/components/ui/button';
import { Sheet } from '@/components/ui/sheet';
import { LogoutButton } from '@/components/logout-button';
import { UpiCard } from '@/components/upi-card';
import { buzz, withTransition } from '@/lib/feedback';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

interface Job {
  id: string;
  service_type: string;
  location: string;
  pay: number;
  customer_name: string;
  status: string;
  description?: string | null;
  bring?: string | null;
  photos?: string[];
}

interface MyJob extends Job {
  customer_phone: string | null;
  completed_at?: string | null;
}

const REFRESH_MS = 30_000;
const rupees = (n: number) => `₹${Number(n).toLocaleString('en-IN')}`;
const prettyPhone = (p: string) => (p.length === 10 ? `${p.slice(0, 5)} ${p.slice(5)}` : p);

function JobSkeleton() {
  return (
    <ul aria-label="Loading jobs" className="divide-y divide-line border-y border-line">
      {[0, 1, 2].map((i) => (
        <li key={i} className="flex items-center gap-4 py-5">
          <div className="flex-1 space-y-2">
            <div className="skeleton h-5 w-32" />
            <div className="skeleton h-4 w-48" />
          </div>
          <div className="skeleton h-7 w-16" />
          <div className="skeleton h-11 w-28" />
        </li>
      ))}
    </ul>
  );
}

function Photos({ photos }: { photos?: string[] }) {
  if (!photos?.length) return null;
  return (
    <div className="mt-3 flex gap-2">
      {photos.map((src, i) => (
        <a
          key={src}
          href={src}
          target="_blank"
          rel="noreferrer"
          className="block h-20 w-20 overflow-hidden rounded-[var(--radius-control)] border-2 border-line transition-transform active:scale-95"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={`Photo ${i + 1} of the job`} loading="lazy" className="h-full w-full object-cover" />
        </a>
      ))}
    </div>
  );
}

export default function DriverDashboard() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [myJobs, setMyJobs] = useState<MyJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [confirming, setConfirming] = useState<Job | null>(null);
  const [accepting, setAccepting] = useState(false);
  const [highlight, setHighlight] = useState<string | null>(null);
  const myJobsRef = useRef<HTMLElement>(null);

  const fetchJobs = useCallback(async () => {
    const res = await fetch('/api/jobs/list', { cache: 'no-store' });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return { open: (data.jobs || []) as Job[], mine: (data.myJobs || []) as MyJob[] };
  }, []);

  // First load, then quietly refresh so new jobs appear without reloading.
  useEffect(() => {
    let alive = true;
    const run = async (first: boolean) => {
      try {
        const { open, mine } = await fetchJobs();
        if (!alive) return;
        setJobs((prev) => {
          const prevIds = new Set(prev.map((j) => j.id));
          const fresh = open.filter((j) => !prevIds.has(j.id)).length;
          if (!first && fresh > 0) {
            toast(fresh === 1 ? 'A new job was posted' : `${fresh} new jobs were posted`, {
              description: 'It is at the top of your list.',
            });
          }
          return open;
        });
        setMyJobs(mine);
        setLoadError('');
      } catch {
        if (first && alive) setLoadError('Could not load jobs. Check your connection and refresh the page.');
      } finally {
        if (first && alive) setLoading(false);
      }
    };
    run(true);
    const timer = setInterval(() => document.visibilityState === 'visible' && run(false), REFRESH_MS);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [fetchJobs]);

  const acceptJob = async () => {
    if (!confirming) return;
    const job = confirming;
    setAccepting(true);
    try {
      const res = await fetch('/api/jobs/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId: job.id }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setConfirming(null);
        if (res.status === 409) {
          toast.error('Someone else took this job', { description: 'It has been removed from your list.' });
          withTransition(() => setJobs((js) => js.filter((j) => j.id !== job.id)));
        } else {
          toast.error('Could not accept this job', { description: data.error || 'Try again in a moment.' });
        }
        return;
      }

      const { open, mine } = await fetchJobs();
      setConfirming(null);
      buzz([20, 40, 30]);
      withTransition(() => {
        setJobs(open);
        setMyJobs(mine);
        setHighlight(job.id);
      });
      toast.success('Job accepted', { description: `Call ${job.customer_name} to plan the visit.` });
      setTimeout(() => myJobsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 350);
      setTimeout(() => setHighlight(null), 2400);
    } catch {
      toast.error('Could not reach the server', { description: 'Check your connection and try again.' });
    } finally {
      setAccepting(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:py-12">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="type-board text-4xl text-paddy">Jobs near you</h1>
          <p className="mt-2 min-h-6 text-muted">
            {!loading && !loadError && (jobs.length === 1 ? '1 open job in Palakkad' : `${jobs.length} open jobs in Palakkad`)}
          </p>
        </div>
        <LogoutButton />
      </div>

      <UpiCard />

      <div className="mt-6">
        {loading ? (
          <JobSkeleton />
        ) : loadError ? (
          <p role="alert" className="rounded-[var(--radius-control)] bg-danger/10 px-4 py-3 text-danger">
            {loadError}
          </p>
        ) : jobs.length === 0 ? (
          <div className="rounded-[var(--radius-board)] bg-leaf px-6 py-10 text-center">
            <p className="text-lg font-bold text-paddy">No open jobs right now</p>
            <p className="mt-1 text-muted">This page checks for new jobs every 30 seconds.</p>
          </div>
        ) : (
          <ul className="divide-y divide-line border-y border-line">
            {jobs.map((job) => (
              <li
                key={job.id}
                style={{ viewTransitionName: `job-${job.id}` }}
                className="flex flex-wrap items-start gap-x-4 gap-y-3 py-5"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-lg font-bold">{job.service_type}</p>
                  <p className="text-muted">{job.location}</p>
                  {job.description && <p className="mt-2 max-w-prose">{job.description}</p>}
                  {job.bring && (
                    <p className="mt-1 text-sm">
                      <span className="font-semibold">Bring:</span> {job.bring}
                    </p>
                  )}
                  <Photos photos={job.photos} />
                </div>
                <p className="type-wide text-2xl font-extrabold text-ink">{rupees(job.pay)}</p>
                <Button onClick={() => setConfirming(job)}>Accept job</Button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {myJobs.length > 0 && (
        <section ref={myJobsRef} className="mt-14 scroll-mt-6">
          <h2 className="type-wide text-2xl font-bold text-paddy">Your jobs</h2>
          <p className="mt-1 text-muted">Jobs you accepted. Call the customer to plan the visit.</p>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {myJobs.map((job) => (
              <li
                key={job.id}
                style={{ viewTransitionName: `job-${job.id}` }}
                className={cn('-mx-3 rounded-[var(--radius-board)] px-3 py-4', highlight === job.id && 'just-changed')}
              >
                <div className="flex items-baseline justify-between gap-4">
                  <p className="font-bold">
                    {job.service_type}
                    {job.status === 'completed' && (
                      <span className="ml-2 rounded-full bg-paddy px-2 py-0.5 align-middle text-xs font-bold text-white">
                        Done
                      </span>
                    )}
                  </p>
                  <p className="type-wide font-extrabold">{rupees(job.pay)}</p>
                </div>
                <p className="text-muted">{job.location}</p>
                {job.description && <p className="mt-1 max-w-prose">{job.description}</p>}
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <span className="text-sm">
                    Customer: <span className="font-semibold">{job.customer_name}</span>
                  </span>
                  {job.customer_phone ? (
                    <a href={`tel:+91${job.customer_phone}`} className={buttonStyles({ variant: 'soft', size: 'sm' })}>
                      Call {prettyPhone(job.customer_phone)}
                    </a>
                  ) : (
                    <span className="text-sm text-muted">No phone number on this older job</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Sheet open={Boolean(confirming)} onClose={() => !accepting && setConfirming(null)} title="Accept this job?">
        {confirming && (
          <>
            <div className="rounded-[var(--radius-board)] bg-leaf px-4 py-3">
              <div className="flex items-baseline justify-between gap-4">
                <p className="text-lg font-bold">{confirming.service_type}</p>
                <p className="type-wide text-2xl font-extrabold">{rupees(confirming.pay)}</p>
              </div>
              <p className="text-muted">{confirming.location}</p>
            </div>
            <p className="mt-3 text-muted">
              You&apos;ll get {confirming.customer_name}&apos;s phone number to plan the visit. Other workers will no
              longer see this job.
            </p>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              <Button size="lg" loading={accepting} onClick={acceptJob} className="sm:order-2">
                {accepting ? 'Accepting…' : 'Yes, accept job'}
              </Button>
              <Button
                size="lg"
                variant="soft"
                disabled={accepting}
                onClick={() => setConfirming(null)}
                className="sm:order-1"
              >
                Not now
              </Button>
            </div>
          </>
        )}
      </Sheet>
    </main>
  );
}
