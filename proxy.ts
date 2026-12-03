import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

// Keeps the login session fresh and sends logged-out visitors to the login page.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (toSet) => {
          toSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    }
  );

  const { data } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;

  if (!data.user && (path.startsWith('/driver') || path.startsWith('/customer'))) {
    const login = request.nextUrl.clone();
    login.pathname = '/auth';
    login.search = `?type=${path.startsWith('/driver') ? 'driver' : 'customer'}`;
    return NextResponse.redirect(login);
  }

  return response;
}

export const config = {
  // API routes check the login themselves, so the proxy only guards pages.
  matcher: ['/driver/:path*', '/customer/:path*'],
};
