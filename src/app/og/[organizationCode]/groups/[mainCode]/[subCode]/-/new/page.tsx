'use client';

import { Typography, Breadcrumb } from 'antd';
import { toAntdBreadcrumbItems } from '@/components/common/breadcrumb';
import { useRouter, useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import CreateRepoForm from './_components/CreateRepoForm';
import type { BreadcrumbItemInput } from '@/components/common/breadcrumb';
import { decodeGroupPathParam } from '../../../../_components/groups-page.runtime';
import styles from './CreateRepoPage.module.css';

const { Paragraph, Title } = Typography;

export default function CreateRepoPage() {
  const router = useRouter();
  const params = useParams();
  const organizationCode = decodeGroupPathParam(params.organizationCode as string);
  const encodedOrganizationCode = encodeURIComponent(organizationCode);
  const t = useTranslations('repoCreate');
  const tGroups = useTranslations('groups');

  const handleCancel = () => {
    router.push(`/og/${encodedOrganizationCode}/groups`);
  };

  const handleSuccess = () => {
    router.push(`/og/${encodedOrganizationCode}/groups?tab=requested`);
  };

  return (
    <div className={styles.page}>
      <div className={`${styles.content} content-1064-fixed`}>
        <div className={styles.breadcrumb}>
          <Breadcrumb items={toAntdBreadcrumbItems([
              { label: tGroups('title'), href: `/og/${encodedOrganizationCode}/groups` },
              { label: t('pageTitle') },
            ] as BreadcrumbItemInput[])} />
        </div>

        <div className={styles.header}>
          <Title level={2} className={styles.title}>
            {t('pageTitle')}
          </Title>

          <Paragraph className={styles.description} type="secondary">
            {t('pageDescription')}
          </Paragraph>
        </div>

        <CreateRepoForm
          onCancel={handleCancel}
          onSuccess={handleSuccess}
        />
      </div>
    </div>
  );
}
