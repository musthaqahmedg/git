'use client';

import { useLang } from '@/lib/i18n/client';

export function LanguageSwitch() {
  const { lang, t, setLang } = useLang();
  return (
    <button
      type="button"
      onClick={() => setLang(lang === 'en' ? 'ml' : 'en')}
      aria-label={t.switchLabel}
      lang={lang === 'en' ? 'ml' : 'en'}
      className="rounded-full border-2 border-paddy/30 px-3 py-1 text-sm font-semibold text-paddy transition-colors hover:border-paddy hover:bg-leaf active:scale-95"
    >
      {t.switchTo}
    </button>
  );
}
