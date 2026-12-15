import RedirectTo from '@/app/RedirectTo';
import { buildGroupsHomePath } from '@/lib/utils/group-route';

export default async function LegacyGroupPage({
  params,
}: {
  params: Promise<{ organizationCode: string }>;
}) {
  const { organizationCode } = await params;
  return <RedirectTo path={buildGroupsHomePath(organizationCode)} />;
}

export { groupParams as generateStaticParams } from '@/demo/static-params';
