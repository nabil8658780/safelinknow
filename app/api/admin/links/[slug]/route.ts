import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/admin';
import { deleteLinkFromDb, toggleLinkActiveInDb, getLinkBySlug } from '@/lib/db';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized admin.' }, { status: 401 });
  }

  const { slug } = await params;
  if (!slug) {
    return NextResponse.json({ error: 'Missing slug parameter.' }, { status: 400 });
  }

  try {
    const body = await req.json().catch(() => null);
    const isActive = Boolean(body?.is_active);

    const success = await toggleLinkActiveInDb(slug, isActive);
    if (!success) {
      return NextResponse.json({ error: 'Failed to update link.' }, { status: 500 });
    }

    return NextResponse.json({ success: true, slug, is_active: isActive });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Error updating link.' }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized admin.' }, { status: 401 });
  }

  const { slug } = await params;
  if (!slug) {
    return NextResponse.json({ error: 'Missing slug parameter.' }, { status: 400 });
  }

  try {
    const success = await deleteLinkFromDb(slug);
    if (!success) {
      return NextResponse.json({ error: 'Failed to delete link.' }, { status: 500 });
    }

    return NextResponse.json({ success: true, slug });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Error deleting link.' }, { status: 500 });
  }
}
