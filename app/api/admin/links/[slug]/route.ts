import { NextRequest, NextResponse } from 'next/server';
import { withAdmin } from '@/lib/admin';
import { deleteLink, setLinkActive } from '@/lib/adminDb';

type Context = { params: Promise<{ slug: string }> };

function result(found: boolean) {
  return found
    ? NextResponse.json({ success: true })
    : NextResponse.json({ error: 'লিংকটি পাওয়া যায়নি।' }, { status: 404 });
}

export async function PATCH(req: NextRequest, { params }: Context) {
  return withAdmin(async () => {
    const body = await req.json().catch(() => null);
    if (typeof body?.is_active !== 'boolean') {
      return NextResponse.json({ error: 'is_active must be true or false.' }, { status: 400 });
    }
    return result(await setLinkActive((await params).slug, body.is_active));
  });
}

export async function DELETE(_req: NextRequest, { params }: Context) {
  return withAdmin(async () => result(await deleteLink((await params).slug)));
}
