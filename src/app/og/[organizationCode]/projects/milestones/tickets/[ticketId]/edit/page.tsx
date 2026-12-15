import RedirectTo from '@/app/RedirectTo';
import { buildPmsTaskEditPath } from '@/lib/projects/pms-ticket-route';

export default async function TicketRedirect({
  params,
}: {
  params: Promise<{ organizationCode: string; ticketId: string }>;
}) {
  const { organizationCode, ticketId } = await params;
  return <RedirectTo path={buildPmsTaskEditPath(organizationCode, ticketId)} />;
}
