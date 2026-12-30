import { NextRequest, NextResponse } from 'next/server';
import { withAdmin } from '@/lib/admin';
import { blockDomain, listBlockedDomains, unblockDomain } from '@/lib/adminDb';

/** Accepts "example.com" or a full URL and returns the bare domain. */
function parseDomain(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const input = value.trim().toLowerCase();
  try {
    const host = new URL(/^https?:\/\//.test(input) ? input : `https://${input}`).hostname;
    const domain = host.replace(/^www\./, '').replace(/\.$/, '');
    return /^(?:[a-z0-9_-]+\.)+[a-z0-9-]{2,}$/.test(domain) ? domain : null;
  } catch {
    return null;
  }
}

export async function GET() {
  return withAdmin(async () => NextResponse.json({ domains: await listBlockedDomains() }));
}

export async function POST(req: NextRequest) {
  return withAdmin(() => change(req, blockDomain));
}

export async function DELETE(req: NextRequest) {
  return withAdmin(() => change(req, unblockDomain));
}

async function change(req: NextRequest, apply: (domain: string) => Promise<void>) {
  const domain = parseDomain((await req.json().catch(() => null))?.domain);
  if (!domain) {
    return NextResponse.json({ error: 'সঠিক ডোমেইন দিন, যেমন example.com' }, { status: 400 });
  }
  await apply(domain);
  return NextResponse.json({ domains: await listBlockedDomains() });
}
