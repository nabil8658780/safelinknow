import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ShareHelper from '@/components/ShareHelper';
import { getLinkBySlug } from '@/lib/db';
import { SITE_NAME, SITE_URL } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return {
    title: { absolute: `Share link | ${SITE_NAME}` },
    robots: { index: false, follow: false },
    alternates: { canonical: `${SITE_URL}/s/${(await params).slug}` },
  };
}

/** Opened by the link's owner in the Google app, because /s/[code] itself redirects away at once. */
export default async function SharePage({ params }: Props) {
  const { slug } = await params;
  if (!(await getLinkBySlug(slug))) notFound();
  return <ShareHelper slug={slug} />;
}
