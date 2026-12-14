import { cookies, headers } from 'next/headers';
import { dictionaries, isLang, LANG_COOKIE, type Lang } from './dict';

/** The visitor's language: their saved choice, else Malayalam if their phone prefers it, else English. */
export async function getLang(): Promise<Lang> {
  const saved = (await cookies()).get(LANG_COOKIE)?.value;
  if (isLang(saved)) return saved;
  const accept = (await headers()).get('accept-language') ?? '';
  return /\bml\b/i.test(accept) ? 'ml' : 'en';
}

export async function getDict() {
  return dictionaries[await getLang()];
}
