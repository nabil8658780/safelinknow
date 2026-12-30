import { NextRequest, NextResponse } from 'next/server';
import { withAdmin } from '@/lib/admin';
import { ADMIN_PAGE_SIZE, getAdminStats, searchLinks } from '@/lib/adminDb';

export async function GET(req: NextRequest) {
  return withAdmin(async () => {
    const query = (req.nextUrl.searchParams.get('q') || '').slice(0, 200);
    const requested = Math.floor(Number(req.nextUrl.searchParams.get('page')));
    const page = requested >= 1 && requested <= 100_000 ? requested : 1;

    const [stats, result] = await Promise.all([getAdminStats(), searchLinks(query, page)]);
    return NextResponse.json({ stats, ...result, page, pageSize: ADMIN_PAGE_SIZE });
  });
}
