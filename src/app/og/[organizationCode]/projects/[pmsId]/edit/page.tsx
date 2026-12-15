import ProjectEditPageContent from './_components/ProjectEditPageContent';

interface ProjectEditPageProps {
  params: Promise<{
    organizationCode: string;
    pmsId: string;
  }>;
}

export default async function ProjectEditPage({ params }: ProjectEditPageProps) {
  const { organizationCode, pmsId } = await params;
  return <ProjectEditPageContent organizationCode={organizationCode} pmsId={pmsId} />;
}
