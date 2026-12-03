'use client';

import { Toaster as Sonner } from 'sonner';

export function Toaster() {
  return (
    <Sonner
      position="top-center"
      offset={72}
      toastOptions={{
        classNames: {
          toast:
            '!rounded-xl !border-2 !border-paddy/20 !bg-white !text-ink !shadow-lg !font-sans !text-base',
          title: '!font-bold',
          description: '!text-muted',
          success: '[&_[data-icon]]:!text-paddy',
          error: '!border-danger/30 [&_[data-icon]]:!text-danger',
        },
      }}
    />
  );
}
