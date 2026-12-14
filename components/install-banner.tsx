'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useT } from '@/lib/i18n/client';

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

const DISMISS_KEY = 'nearhand-install-dismissed';

/** Invites phone users to add NearHand to their home screen. */
export function InstallBanner() {
  const t = useT();
  const [promptEvent, setPromptEvent] = useState<InstallEvent | null>(null);
  const [iosTip, setIosTip] = useState(false);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    let dismissed = false;
    try {
      dismissed = localStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      // Storage blocked: just show the banner.
    }
    if (standalone || dismissed) return;

    const ua = navigator.userAgent;
    const isIos = /iPhone|iPad|iPod/.test(ua) && !/CriOS|FxiOS/.test(ua);
    if (isIos) {
      setIosTip(true);
      setHidden(false);
    }

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e as InstallEvent);
      setHidden(false);
    };
    const onInstalled = () => {
      setHidden(true);
      toast.success(t.install.installed, { description: t.install.installedBody });
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const dismiss = () => {
    setHidden(true);
    try {
      localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // Ignore.
    }
  };

  const install = async () => {
    if (!promptEvent) return;
    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    setPromptEvent(null);
    if (outcome === 'accepted') setHidden(true);
  };

  if (hidden) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] [animation:sheet-up_320ms_cubic-bezier(0.2,0.9,0.3,1)]">
      <div className="mx-auto flex max-w-md items-center gap-3 rounded-2xl border-2 border-paddy/20 bg-white p-3 shadow-xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons/icon-192.png" alt="" className="h-11 w-11 shrink-0 rounded-lg" />
        <div className="min-w-0 flex-1">
          <p className="font-bold leading-tight">{t.install.title}</p>
          <p className="text-sm text-muted">
            {iosTip && !promptEvent ? t.install.iosTip : t.install.body}
          </p>
        </div>
        {promptEvent && (
          <Button size="sm" onClick={install}>
            {t.install.install}
          </Button>
        )}
        <button
          type="button"
          onClick={dismiss}
          aria-label={t.install.hide}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted hover:bg-leaf hover:text-ink"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
