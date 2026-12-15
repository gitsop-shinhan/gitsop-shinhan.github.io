import { groups } from '@/demo/repositories';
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

export function generateStaticParams() {
  return groups.map(group => ({ mainCode: group.name }));
}
