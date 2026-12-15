import { redirect } from 'next/navigation';
import { buildPmsTaskEditPath } from '@/lib/projects/pms-ticket-route';

type SearchParamValue = string | string[] | undefined;

type ProjectMilestoneTicketEditPageProps = {
  params: Promise<{
    organizationCode: string;
    ticketId: string;
  }>;
  searchParams: Promise<Record<string, SearchParamValue>>;
};

const serializeSearchParams = (searchParams: Record<string, SearchParamValue>) => {
  const nextSearchParams = new URLSearchParams();

  Object.entries(searchParams).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.forEach((item) => {
        nextSearchParams.append(key, item);
      });
      return;
    }

    if (typeof value === 'string') {
      nextSearchParams.set(key, value);
    }
  });

  const serialized = nextSearchParams.toString();
  return serialized ? `?${serialized}` : '';
};

export default async function ProjectMilestoneTicketEditPage({
  params,
  searchParams,
}: ProjectMilestoneTicketEditPageProps) {
  const { organizationCode, ticketId } = await params;
  const resolvedSearchParams = await searchParams;

  redirect(`${buildPmsTaskEditPath(organizationCode, ticketId)}${serializeSearchParams(resolvedSearchParams)}`);
}
