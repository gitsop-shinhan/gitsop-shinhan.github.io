import RedirectTo from '@/app/RedirectTo';
import { buildPmsTaskDetailPath } from '@/lib/projects/pms-ticket-route';

export default async function TicketRedirect({
  params,
}: {
  params: Promise<{ organizationCode: string; ticketId: string }>;
}) {
  const { organizationCode, ticketId } = await params;
  return <RedirectTo path={buildPmsTaskDetailPath(organizationCode, ticketId)} />;
}
