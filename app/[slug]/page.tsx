import type { Metadata } from 'next';
import LinkGateway, {
  buildGatewayMetadata,
  type GatewaySearchParams,
} from '@/components/LinkGateway';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ slug: string }>;
  searchParams?: GatewaySearchParams;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return buildGatewayMetadata(`/${(await params).slug}`);
}

/** Legacy short links without the /s/ prefix. */
export default async function LegacyShortLinkPage({ params, searchParams }: Props) {
  return <LinkGateway slug={(await params).slug} searchParams={searchParams} />;
}
