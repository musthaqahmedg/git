'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button, buttonStyles } from '@/components/ui/button';
import { LogoutButton } from '@/components/logout-button';
import { buzz, withTransition } from '@/lib/feedback';
import { PaySheet, type PayTarget } from '@/components/pay-sheet';
import { cn } from '@/lib/utils';
import { resizeImage } from '@/lib/resize-image';

export const dynamic = 'force-dynamic';

const services = ['Car Ride', 'Plumbing', 'Electrical Work', 'Carpentry', 'Cleaning'];

const examples: Record<string, { describe: string; bring: string }> = {
  'Car Ride': { describe: 'Drive my car from Olavakkode to Kochi airport. Leave at 6 am.', bring: 'Driving licence' },
  Plumbing: { describe: 'Kitchen tap is leaking and the sink drains slowly.', bring: 'Pipe wrench, spare washers' },
  'Electrical Work': { describe: 'Two ceiling fans not working. One switch sparks.', bring: 'Tester, spare switch' },
  Carpentry: { describe: 'Cupboard door hinge is broken and needs fixing.', bring: 'Drill, screws' },
  Cleaning: { describe: '2-bedroom flat: kitchen, 2 bathrooms and all floors.', bring: 'Mop and bucket' },
};

const MAX_PHOTOS = 3;

type Photo = { id: string; preview: string; url?: string; status: 'uploading' | 'done' | 'error' };

interface MyJob {
  id: string;
  service_type: string;
  location: string;
  pay: number;
  status: string;
  created_at: string;
  worker: { name: string; phone: string | null; upi_id: string | null } | null;
}

const rupees = (n: number) => `₹${Number(n).toLocaleString('en-IN')}`;
const prettyPhone = (p: string) => (p.length === 10 ? `${p.slice(0, 5)} ${p.slice(5)}` : p);
const REFRESH_MS = 20_000;

function Tracker({ status }: { status: string }) {
  const steps = ['Posted', 'Accepted', 'Done'];
  const reached = status === 'completed' ? 2 : status === 'accepted' ? 1 : 0;
  return (
    <ol className="mt-3 flex flex-wrap items-center gap-2" aria-label="Job progress">
      {steps.map((label, i) => {
        const done = i <= reached;
        return (
          <li key={label} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden className={cn('h-0.5 w-6 rounded', done ? 'bg-paddy' : 'bg-line')} />}
            <span
              aria-hidden
              className={cn(
                'grid h-6 w-6 place-items-center rounded-full text-xs font-bold',
                done ? 'bg-paddy text-white' : 'border-2 border-line text-muted'
              )}
            >
              {done ? '✓' : i + 1}
            </span>
            <span className={cn('text-sm', done ? 'font-semibold text-ink' : 'text-muted')}>
              {label}
              <span className="sr-only">{done ? ' (done)' : ' (waiting)'}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function ListSkeleton() {
  return (
    <ul aria-label="Loading your jobs" className="mt-4 space-y-4">
      {[0, 1].map((i) => (
        <li key={i} className="space-y-2">
          <div className="skeleton h-5 w-40" />
          <div className="skeleton h-4 w-56" />
          <div className="skeleton h-6 w-64" />
        </li>
      ))}
    </ul>
  );
}

const inputClass =
  'h-12 w-full rounded-[var(--radius-control)] border-2 border-line bg-white px-4 text-base outline-none focus:border-paddy';

export default function CustomerDashboard() {
  const [service, setService] = useState(services[0]);
  const [location, setLocation] = useState('');
  const [pay, setPay] = useState('');
  const [myName, setMyName] = useState('');
  const [myJobs, setMyJobs] = useState<MyJob[] | null>(null);

  const [highlight, setHighlight] = useState<string | null>(null);
  const [paying, setPaying] = useState<PayTarget | null>(null);
  const [completing, setCompleting] = useState<string | null>(null);

  const markDone = async (job: MyJob) => {
    setCompleting(job.id);
    try {
      const res = await fetch('/api/jobs/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId: job.id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error);
      const jobs = await loadMyJobs();
      buzz(30);
      withTransition(() => jobs && setMyJobs(jobs));
      flash(job.id);
      toast.success('Job marked as done', { description: `Thanks for using NearHand.` });
    } catch (err) {
      toast.error('Could not mark this job as done', {
        description: err instanceof Error && err.message ? err.message : 'Try again in a moment.',
      });
    } finally {
      setCompleting(null);
    }
  };
  const myJobsRef = useRef<HTMLElement>(null);

  const flash = (id: string) => {
    setHighlight(id);
    setTimeout(() => setHighlight(null), 2400);
  };

  const loadMyJobs = useCallback(async () => {
    const res = await fetch('/api/jobs/mine', { cache: 'no-store' });
    if (!res.ok) return null;
    const data = await res.json();
    setMyName(data.name);
    return data.jobs as MyJob[];
  }, []);

  // Load once, then check every 20 seconds so the customer sees when a worker accepts.
  useEffect(() => {
    let alive = true;
    const run = async (first: boolean) => {
      const jobs = await loadMyJobs();
      if (!alive || !jobs) return;
      setMyJobs((prev) => {
        if (!first && prev) {
          const was = new Map(prev.map((j) => [j.id, j.status]));
          const newlyAccepted = jobs.find((j) => j.status !== 'available' && was.get(j.id) === 'available');
          if (newlyAccepted) {
            buzz([20, 40, 30]);
            toast.success(`${newlyAccepted.worker?.name ?? 'A worker'} accepted your job`, {
              description: `${newlyAccepted.service_type} at ${newlyAccepted.location}. They can call you now.`,
            });
            flash(newlyAccepted.id);
          }
        }
        return jobs;
      });
    };
    run(true);
    const timer = setInterval(() => document.visibilityState === 'visible' && run(false), REFRESH_MS);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [loadMyJobs]);
  const [description, setDescription] = useState('');
  const [bring, setBring] = useState('');
  const [photos, setPhotos] = useState<Photo[]>([]);
  const fileInput = useRef<HTMLInputElement>(null);
  const uploading = photos.some((p) => p.status === 'uploading');

  const addPhotos = async (files: FileList | null) => {
    if (!files) return;
    const room = MAX_PHOTOS - photos.length;
    const picked = Array.from(files).slice(0, room);

    for (const file of picked) {
      const id = crypto.randomUUID();
      const preview = URL.createObjectURL(file);
      setPhotos((ps) => [...ps, { id, preview, status: 'uploading' }]);
      try {
        const body = new FormData();
        body.append('photo', await resizeImage(file), 'photo.jpg');
        const res = await fetch('/api/jobs/upload-photo', { method: 'POST', body });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setPhotos((ps) => ps.map((p) => (p.id === id ? { ...p, url: data.url, status: 'done' } : p)));
      } catch {
        setPhotos((ps) => ps.map((p) => (p.id === id ? { ...p, status: 'error' } : p)));
      }
    }
    if (fileInput.current) fileInput.current.value = '';
  };

  const removePhoto = (id: string) => {
    setPhotos((ps) => {
      const gone = ps.find((p) => p.id === id);
      if (gone) URL.revokeObjectURL(gone.preview);
      return ps.filter((p) => p.id !== id);
    });
  };
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState('');

  const postJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setPosting(true);
    setError('');
    try {
      const res = await fetch('/api/jobs/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_type: service,
          location,
          pay: Number(pay),
          description,
          bring,
          photos: photos.filter((p) => p.status === 'done').map((p) => p.url),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error);
      const newId: string | undefined = data.job?.id;
      const jobs = await loadMyJobs();
      buzz(30);
      withTransition(() => jobs && setMyJobs(jobs));
      toast.success('Job posted', { description: `${service} at ${location}. Nearby workers can see it now.` });
      if (newId) flash(newId);
      setTimeout(() => myJobsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300);
      setLocation('');
      setPay('');
      setDescription('');
      setBring('');
      photos.forEach((p) => URL.revokeObjectURL(p.preview));
      setPhotos([]);
    } catch (err) {
      const msg = err instanceof Error && err.message ? err.message : 'Could not post the job. Try again.';
      setError(msg);
      toast.error('Job not posted', { description: msg });
    } finally {
      setPosting(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-xl px-4 py-8 sm:py-12">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="type-board text-4xl text-paddy">Book help</h1>
          {myName && <p className="mt-2 text-muted">Logged in as {myName}</p>}
        </div>
        <LogoutButton />
      </div>


      <form onSubmit={postJob} className="mt-8 space-y-6">
        <fieldset>
          <legend className="mb-2 font-semibold">What do you need?</legend>
          <div className="flex flex-wrap gap-2">
            {services.map((s) => (
              <label
                key={s}
                className={cn(
                  'cursor-pointer rounded-[var(--radius-control)] border-2 px-4 py-2 font-semibold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-turmeric',
                  service === s ? 'border-paddy bg-paddy text-white' : 'border-line bg-white text-ink hover:border-paddy'
                )}
              >
                <input
                  type="radio"
                  name="service"
                  value={s}
                  checked={service === s}
                  onChange={() => setService(s)}
                  className="sr-only"
                />
                {s}
              </label>
            ))}
          </div>
        </fieldset>

        <label className="block">
          <span className="mb-1 block font-semibold">Where?</span>
          <input
            required
            placeholder="e.g. Olavakkode, near the railway station"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className={inputClass}
          />
        </label>

        <label className="block">
          <span className="mb-1 block font-semibold">Describe the job</span>
          <span className="mb-2 block text-sm text-muted">Optional. Helps the worker know what to expect.</span>
          <textarea
            rows={3}
            maxLength={1000}
            placeholder={`e.g. ${examples[service].describe}`}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-[var(--radius-control)] border-2 border-line bg-white px-4 py-3 text-base outline-none focus:border-paddy"
          />
        </label>

        <label className="block">
          <span className="mb-1 block font-semibold">What should they bring?</span>
          <span className="mb-2 block text-sm text-muted">Optional.</span>
          <input
            maxLength={300}
            placeholder={`e.g. ${examples[service].bring}`}
            value={bring}
            onChange={(e) => setBring(e.target.value)}
            className={inputClass}
          />
        </label>

        <div>
          <p className="mb-1 font-semibold">Photos</p>
          <p className="mb-2 text-sm text-muted">Optional. Up to {MAX_PHOTOS} photos of the job.</p>
          <div className="flex flex-wrap gap-3">
            {photos.map((p) => (
              <div key={p.id} className="relative h-24 w-24 overflow-hidden rounded-[var(--radius-control)] border-2 border-line bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.preview} alt="" className={cn('h-full w-full object-cover', p.status === 'uploading' && 'opacity-50')} />
                {p.status === 'uploading' && (
                  <span className="absolute inset-x-0 bottom-0 bg-ink/70 py-0.5 text-center text-xs text-white">Uploading…</span>
                )}
                {p.status === 'error' && (
                  <span className="absolute inset-x-0 bottom-0 bg-danger py-0.5 text-center text-xs text-white">Failed</span>
                )}
                <button
                  type="button"
                  onClick={() => removePhoto(p.id)}
                  aria-label="Remove photo"
                  className="absolute right-1 top-1 grid h-7 w-7 place-items-center rounded-full bg-ink/80 text-sm font-bold text-white hover:bg-ink"
                >
                  ✕
                </button>
              </div>
            ))}
            {photos.length < MAX_PHOTOS && (
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                className="grid h-24 w-24 place-items-center rounded-[var(--radius-control)] border-2 border-dashed border-paddy/50 bg-white text-center text-sm font-semibold text-paddy hover:border-paddy"
              >
                + Add photo
              </button>
            )}
          </div>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => addPhotos(e.target.files)}
            className="sr-only"
            tabIndex={-1}
          />
        </div>

        <label className="block">
          <span className="mb-1 block font-semibold">How much will you pay?</span>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-semibold text-muted">₹</span>
            <input
              required
              type="number"
              inputMode="numeric"
              min={1}
              value={pay}
              onChange={(e) => setPay(e.target.value)}
              className={cn(inputClass, 'pl-9')}
            />
          </div>
        </label>


        {error && (
          <p role="alert" className="rounded-[var(--radius-control)] bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
            {error}
          </p>
        )}

        <Button type="submit" size="lg" loading={posting} disabled={uploading} className="w-full">
          {posting ? 'Posting…' : uploading ? 'Uploading photos…' : 'Post job'}
        </Button>
      </form>

      <section ref={myJobsRef} className="mt-14 scroll-mt-6">
        <h2 className="type-wide text-2xl font-bold text-paddy">Your jobs</h2>
        {myJobs === null ? (
          <ListSkeleton />
        ) : myJobs.length === 0 ? (
          <p className="mt-4 text-muted">Jobs you post show up here, so you can see when a worker takes them.</p>
        ) : (
          <>
            <p className="mt-1 text-sm text-muted">Updates by itself every 20 seconds.</p>
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {myJobs.map((job) => {
                const accepted = job.status === 'accepted';
                const done = job.status === 'completed';
                return (
                  <li
                    key={job.id}
                    style={{ viewTransitionName: `myjob-${job.id}` }}
                    className={cn('-mx-3 rounded-[var(--radius-board)] px-3 py-4', highlight === job.id && 'just-changed')}
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <p className="font-bold">{job.service_type}</p>
                      <p className="type-wide font-extrabold">{rupees(job.pay)}</p>
                    </div>
                    <p className="text-muted">{job.location}</p>
                    <Tracker status={job.status} />
                    {done ? (
                      <p className="mt-2 text-sm text-muted">
                        Done{job.worker?.name ? ` by ${job.worker.name}` : ''}.
                      </p>
                    ) : accepted ? (
                      <>
                        <div className="mt-3 flex flex-wrap items-center gap-3">
                          <span className="text-sm">
                            Worker: <span className="font-semibold">{job.worker?.name ?? 'Assigned'}</span>
                          </span>
                          {job.worker?.phone && (
                            <a href={`tel:+91${job.worker.phone}`} className={buttonStyles({ variant: 'soft', size: 'sm' })}>
                              Call {prettyPhone(job.worker.phone)}
                            </a>
                          )}
                        </div>
                        <div className="mt-3 grid grid-cols-2 gap-2">
                          <Button
                            onClick={() =>
                              setPaying({
                                name: job.worker?.name ?? 'the worker',
                                upi_id: job.worker?.upi_id ?? null,
                                amount: Number(job.pay),
                                note: `NearHand ${job.service_type}`,
                              })
                            }
                          >
                            Pay {rupees(job.pay)}
                          </Button>
                          <Button variant="soft" loading={completing === job.id} onClick={() => markDone(job)}>
                            Mark job done
                          </Button>
                        </div>
                      </>
                    ) : (
                      <p className="mt-2 text-sm text-muted">Waiting for a nearby worker to accept.</p>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>

      <PaySheet target={paying} onClose={() => setPaying(null)} />
    </main>
  );
}
