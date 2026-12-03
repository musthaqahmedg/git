'use client';

import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { LogoutButton } from '@/components/logout-button';
import { PhoneLink } from '@/components/phone-link';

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
}

const rupees = (n: number) => `₹${Number(n).toLocaleString('en-IN')}`;

export default function DriverDashboard() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [myJobs, setMyJobs] = useState<MyJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [accepting, setAccepting] = useState<string | null>(null);
  const [accepted, setAccepted] = useState<Set<string>>(new Set());
  const [rowError, setRowError] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/jobs/list');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setJobs(data.jobs || []);
      setMyJobs(data.myJobs || []);
    } catch {
      setLoadError('Could not load jobs. Refresh the page to try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const acceptJob = async (jobId: string) => {
    setAccepting(jobId);
    setRowError((e) => ({ ...e, [jobId]: '' }));
    try {
      const res = await fetch('/api/jobs/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error);
      setAccepted((s) => new Set(s).add(jobId));
      load();
    } catch (err) {
      const msg = err instanceof Error && err.message ? err.message : 'Could not accept this job. Try again.';
      setRowError((e) => ({ ...e, [jobId]: msg }));
    } finally {
      setAccepting(null);
    }
  };

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:py-12">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="type-board text-4xl text-paddy">Jobs near you</h1>
          {!loading && !loadError && (
            <p className="mt-2 text-muted">
              {jobs.length === 1 ? '1 open job' : `${jobs.length} open jobs`} in Palakkad
            </p>
          )}
        </div>
        <LogoutButton />
      </div>

      <div className="mt-8">
        {loading ? (
          <p className="text-muted">Loading jobs…</p>
        ) : loadError ? (
          <p role="alert" className="rounded-[var(--radius-control)] bg-danger/10 px-4 py-3 text-danger">
            {loadError}
          </p>
        ) : jobs.length === 0 ? (
          <div className="rounded-[var(--radius-board)] bg-leaf px-6 py-10 text-center">
            <p className="text-lg font-bold text-paddy">No open jobs right now</p>
            <p className="mt-1 text-muted">New jobs show up here as soon as customers post them.</p>
          </div>
        ) : (
          <ul className="divide-y divide-line border-y border-line">
            {jobs.map((job) => {
              const done = accepted.has(job.id);
              return (
                <li key={job.id} className="flex flex-wrap items-start gap-x-4 gap-y-3 py-5">
                  <div className="min-w-0 flex-1">
                    <p className="text-lg font-bold">{job.service_type}</p>
                    <p className="text-muted">{job.location}</p>
                    {job.description && <p className="mt-2 max-w-prose">{job.description}</p>}
                    {job.bring && (
                      <p className="mt-1 text-sm">
                        <span className="font-semibold">Bring:</span> {job.bring}
                      </p>
                    )}
                    {job.photos && job.photos.length > 0 && (
                      <div className="mt-3 flex gap-2">
                        {job.photos.map((src, i) => (
                          <a
                            key={src}
                            href={src}
                            target="_blank"
                            rel="noreferrer"
                            className="block h-20 w-20 overflow-hidden rounded-[var(--radius-control)] border-2 border-line"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={src} alt={`Photo ${i + 1} of the job`} loading="lazy" className="h-full w-full object-cover" />
                          </a>
                        ))}
                      </div>
                    )}
                    {rowError[job.id] && (
                      <p role="alert" className="mt-1 text-sm text-danger">
                        {rowError[job.id]}
                      </p>
                    )}
                  </div>
                  <p className="type-wide text-2xl font-extrabold text-ink">{rupees(job.pay)}</p>
                  {done ? (
                    <span className="inline-flex h-11 items-center rounded-[var(--radius-control)] bg-leaf px-5 font-semibold text-paddy">
                      Accepted
                    </span>
                  ) : (
                    <Button onClick={() => acceptJob(job.id)} disabled={accepting === job.id}>
                      {accepting === job.id ? 'Accepting…' : 'Accept job'}
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {myJobs.length > 0 && (
        <section className="mt-14">
          <h2 className="type-wide text-2xl font-bold text-paddy">Your jobs</h2>
          <p className="mt-1 text-muted">Jobs you accepted. Call the customer to plan the visit.</p>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {myJobs.map((job) => (
              <li key={job.id} className="py-4">
                <div className="flex items-baseline justify-between gap-4">
                  <p className="font-bold">{job.service_type}</p>
                  <p className="type-wide font-extrabold">{rupees(job.pay)}</p>
                </div>
                <p className="text-muted">{job.location}</p>
                {job.description && <p className="mt-1 max-w-prose">{job.description}</p>}
                <p className="mt-2 rounded-[var(--radius-board)] bg-leaf px-3 py-2 text-sm">
                  <span className="font-semibold">{job.customer_name}</span>
                  {job.customer_phone ? (
                    <>
                      {'. Call '}
                      <PhoneLink phone={job.customer_phone} />
                    </>
                  ) : (
                    '. No phone number on this older job.'
                  )}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
