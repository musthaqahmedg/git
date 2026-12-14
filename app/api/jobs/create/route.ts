import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase';
import { requireRole } from '@/lib/supabase/require';
import { getDict } from '@/lib/i18n/server';

const MAX_PHOTOS = 3;

export async function POST(req: Request) {
  const { account, error: denied } = await requireRole('customer');
  if (denied) return denied;

  const t = await getDict();
  try {
    const { service_type, location, pay, description, bring, photos } = await req.json();

    if (!service_type || !location || !(Number(pay) > 0)) {
      return NextResponse.json(
        { error: t.err.fillJob },
        { status: 400 }
      );
    }

    // Only accept photos that were uploaded to this project's job-photos bucket.
    const photoPrefix = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/job-photos/`;
    const photoUrls = (Array.isArray(photos) ? photos : [])
      .filter((u): u is string => typeof u === 'string' && u.startsWith(photoPrefix))
      .slice(0, MAX_PHOTOS);

    const { data, error } = await supabaseServer()
      .from('jobs')
      .insert({
        service_type: String(service_type).slice(0, 60),
        location: String(location).slice(0, 200),
        pay: Number(pay),
        customer_name: account.profile.name,
        customer_id: account.user.id,
        description: description ? String(description).slice(0, 1000) : null,
        bring: bring ? String(bring).slice(0, 300) : null,
        photos: photoUrls,
        status: 'available',
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ job: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: t.err.server }, { status: 500 });
  }
}
