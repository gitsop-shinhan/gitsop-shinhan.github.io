import ProjectDetailPageContent from './_components/ProjectDetailPageContent';

interface ProjectDetailPageProps {
  params: Promise<{
    organizationCode: string;
    pmsId: string;
  }>;
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { organizationCode, pmsId } = await params;
  return <ProjectDetailPageContent organizationCode={organizationCode} pmsId={pmsId} />;
}
