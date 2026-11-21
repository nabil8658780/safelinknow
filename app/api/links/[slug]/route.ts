import { NextRequest, NextResponse } from 'next/server';
import { deactivateLink, getLinkBySlug } from '@/lib/db';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const link = await getLinkBySlug(slug);
    if (!link) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    return NextResponse.json({
      slug: link.slug,
      clicks: link.clicks,
      created_at: link.created_at,
    });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    await deactivateLink(slug);
    return NextResponse.json({ success: true, message: 'Link deactivated' });
  } catch (err) {
    console.error('Delete error:', err);
    return NextResponse.json({ error: 'Failed to deactivate link' }, { status: 500 });
  }
}
