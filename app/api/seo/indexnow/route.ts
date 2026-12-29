import { NextResponse } from 'next/server';
import { pingIndexNowSearchEngines } from '@/lib/indexnow';

export const dynamic = 'force-dynamic';

export async function GET() {
  const summary = await pingIndexNowSearchEngines();
  return NextResponse.json(summary, { status: 200 });
}

export async function POST() {
  const summary = await pingIndexNowSearchEngines();
  return NextResponse.json(summary, { status: 200 });
}
