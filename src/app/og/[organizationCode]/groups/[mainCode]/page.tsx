import { redirect } from 'next/navigation';
import { buildGroupsHomePath } from '@/lib/utils/group-route';

export default async function LegacyGroupPage({
  params,
}: {
  params: Promise<{ organizationCode: string }>;
}) {
  const { organizationCode } = await params;
  redirect(buildGroupsHomePath(organizationCode));
}
