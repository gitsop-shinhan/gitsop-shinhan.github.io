import DashboardActivityPageContent from './_components/DashboardActivityPageContent';

interface DashboardActivityPageProps {
  params: Promise<{
    organizationCode: string;
  }>;
}

export default async function DashboardActivityPage({
  params,
}: DashboardActivityPageProps) {
  const { organizationCode } = await params;

  return <DashboardActivityPageContent organizationCode={organizationCode} />;
}
