import SecurityExecutionPageContent from './_components/SecurityExecutionPageContent';

interface SecurityExecutionPageProps {
  params: Promise<{
    secId: string;
  }>;
}

export default async function SecurityExecutionPage({ params }: SecurityExecutionPageProps) {
  const { secId } = await params;
  return <SecurityExecutionPageContent secId={secId} />;
}
