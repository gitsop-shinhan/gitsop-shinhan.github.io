import { Breadcrumb } from 'antd';
import { toAntdBreadcrumbItems } from '@/components/common/breadcrumb';
import OrganizationSecuritiesPageContent from './_components/OrganizationSecuritiesPageContent';
import { getTranslations } from 'next-intl/server';
import styles from './page.module.css';

interface OrganizationSecuritiesPageProps {
  params: Promise<{
    organizationCode: string;
    scanType: string;
  }>;
}

export default async function OrganizationSecuritiesPage({ params }: OrganizationSecuritiesPageProps) {
  const { organizationCode, scanType } = await params;
  const decodedOrganizationCode = decodeURIComponent(organizationCode);
  const decodedScanType = decodeURIComponent(scanType);
  const tNav = await getTranslations('nav');

  return (
    <div className={`${styles.container} content-1604-fixed`}>
      <div className={styles.contentArea}>
        <Breadcrumb
          items={toAntdBreadcrumbItems([
            {
              label: tNav('securityMenu'),
              href: `/og/${encodeURIComponent(decodedOrganizationCode)}/securities/sast`,
            },
            { label: decodedScanType.toUpperCase() },
          ])}
        />
        <OrganizationSecuritiesPageContent
          organizationCode={decodedOrganizationCode}
          scanTypeParam={decodedScanType}
        />
      </div>
    </div>
  );
}
