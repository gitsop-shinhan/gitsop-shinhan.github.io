'use client';

import { Breadcrumb } from 'antd';
import { toAntdBreadcrumbItems } from '@/components/common/breadcrumb';
import OrganizationSecuritiesPageContent from './_components/OrganizationSecuritiesPageContent';
import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import styles from './page.module.css';

export default function OrganizationSecuritiesPage() {
  const { organizationCode, scanType } = useParams<{ organizationCode: string; scanType: string }>();
  const decodedOrganizationCode = decodeURIComponent(organizationCode);
  const decodedScanType = decodeURIComponent(scanType);
  const tNav = useTranslations('nav');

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
