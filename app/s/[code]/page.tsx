import type { Metadata } from 'next';
import LinkGateway, {
  buildGatewayMetadata,
  type GatewaySearchParams,
} from '@/components/LinkGateway';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ code: string }>;
  searchParams?: GatewaySearchParams;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return buildGatewayMetadata(`/s/${(await params).code}`);
}

export default async function ShortLinkPage({ params, searchParams }: Props) {
  return <LinkGateway slug={(await params).code} searchParams={searchParams} />;
}
