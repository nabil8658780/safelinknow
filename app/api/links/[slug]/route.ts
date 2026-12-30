import { NextRequest, NextResponse } from 'next/server';
import {
  checkAndRecordIpRateLimit,
  getLinkBySlug,
  isEditKeyValid,
  updateLinkDestination,
} from '@/lib/db';
import { checkDestination, getClientIp } from '@/lib/linkChecks';

/** Public link stats. The destination URL is deliberately not returned. */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const link = await getLinkBySlug((await params).slug);
    if (!link) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    return NextResponse.json({
      slug: link.slug,
      clicks: link.clicks,
      created_at: link.created_at,
    });
  } catch (err) {
    console.error('Link stats error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

/** Changes the destination. Needs the edit key that was returned when the link was created. */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const body = await req.json().catch(() => null);
    const editKey = typeof body?.edit_key === 'string' ? body.edit_key : '';
    if (!(await isEditKeyValid(slug, editKey))) {
      return NextResponse.json({ error: 'You cannot edit this link.' }, { status: 403 });
    }

    const rateLimit = await checkAndRecordIpRateLimit(getClientIp(req.headers));
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: 'You can create or edit a maximum of 20 links per hour. Please try again later.' },
        { status: 429 }
      );
    }

    const destination = await checkDestination(typeof body.url === 'string' ? body.url : '');
    if (destination.error !== undefined) {
      return NextResponse.json({ error: destination.error }, { status: 400 });
    }

    // An edited link could otherwise point at itself and redirect forever
    const ownHost = (req.headers.get('host') || '').split(':')[0].replace(/^www\./, '');
    if (new URL(destination.url).hostname.replace(/^www\./, '') === ownHost) {
      return NextResponse.json({ error: 'A link cannot lead back to this site.' }, { status: 400 });
    }

    const link = await updateLinkDestination(slug, destination.url);
    if (!link) {
      return NextResponse.json({ error: 'This link is no longer active.' }, { status: 404 });
    }
    return NextResponse.json({ original_url: link.original_url, updated_at: link.updated_at });
  } catch (err) {
    console.error('Link edit error:', err);
    return NextResponse.json({ error: 'The change was not saved. Try again.' }, { status: 500 });
  }
}
