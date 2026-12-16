'use client';

import { Breadcrumb } from 'antd';
import { useMemo } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import type { BreadcrumbItemInput } from '@/components/common/breadcrumb';
import { toAntdBreadcrumbItems } from '@/components/common/breadcrumb';
import MRCreateScreen from '@/components/merge-requests/mr-create-screen';
import type { MRCreateLoadPayload, MRCreateType } from '@/components/merge-requests/mr-create-screen/actions';
import { useRepoParams } from '@/hooks/useRepoParams';
import { getCurrentUserIdentityFromAuthUser } from '@/lib/auth/user-identity';
import { useAuth } from '@/lib/providers/auth-provider';
import {
  buildRepositoryBasePath,
  isRepositorySubCodePlaceholder,
} from '@/lib/utils/repository-path';
import { createMRCreatePageActions } from '../_actions/mr-create.actions';
import styles from './MergeRequestCreatePageContent.module.css';

type QueryReader = {
  get: (name: string) => string | null;
};

const toOptionalQueryValue = (value?: string | null) => {
  if (typeof value !== 'string') {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
};

const getFirstQueryValue = (query: QueryReader, keys: string[]) => {
  for (const key of keys) {
    const value = toOptionalQueryValue(query.get(key));
    if (value) {
      return value;
    }
  }

  return undefined;
};

export default function MergeRequestCreatePageContent() {
  const params = useParams<{ organizationCode: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const { mainCode, subCode, repoCode, projectId } = useRepoParams();
  const tGroups = useTranslations('groups');
  const tCreate = useTranslations('mergeRequests.mrCreateScreen');

  const organizationCode = params?.organizationCode ?? '';
  const currentUserIdentity = useMemo(() => getCurrentUserIdentityFromAuthUser(user), [user]);
  const gitType = searchParams.get('gitType') ?? undefined;
  const mrCreateType: MRCreateType = 'general';
  const sourceBranch = getFirstQueryValue(searchParams, ['sourceBranch', 'source']);
  const targetBranch = getFirstQueryValue(searchParams, ['targetBranch', 'target']);
  const title = toOptionalQueryValue(searchParams.get('title'));
  const description = searchParams.get('description') ?? undefined;

  const repoBasePath = useMemo(() => buildRepositoryBasePath({
    organizationCode,
    mainCode,
    subCode,
    repoCode,
  }), [mainCode, organizationCode, repoCode, subCode]);

  const breadcrumbItems = useMemo<BreadcrumbItemInput[]>(() => {
    const items: BreadcrumbItemInput[] = [
      {
        label: tGroups('title'),
        href: `/og/${organizationCode}/groups`,
      },
      {
        label: mainCode,
        href: `/og/${organizationCode}/groups/${mainCode}`,
      },
    ];

    if (!isRepositorySubCodePlaceholder(subCode)) {
      items.push({
        label: subCode,
        href: `/og/${organizationCode}/groups/${mainCode}/${subCode}`,
      });
    }

    items.push(
      {
        label: repoCode,
        href: repoBasePath,
      },
      {
        label: tCreate('page.title'),
      },
    );

    return items;
  }, [mainCode, organizationCode, repoBasePath, repoCode, subCode, tCreate, tGroups]);

  const loadPayload = useMemo<MRCreateLoadPayload>(() => ({
    organizationCode,
    mainCode,
    subCode,
    repoCode,
    projectId,
    mrCreateType,
    gitType,
    sourceBranch,
    targetBranch,
    title,
    description,
    currentUserId: currentUserIdentity?.userId,
  }), [
    currentUserIdentity?.userId,
    description,
    mrCreateType,
    gitType,
    mainCode,
    organizationCode,
    projectId,
    repoCode,
    sourceBranch,
    subCode,
    targetBranch,
    title,
  ]);

  const actions = useMemo(
    () => createMRCreatePageActions({ push: (href: string) => router.push(href) }),
    [router],
  );

  return (
    <div className={styles.pageShell}>
      <div className={styles.breadcrumbContainer}>
        <Breadcrumb items={toAntdBreadcrumbItems(breadcrumbItems)} />
      </div>
      <MRCreateScreen
        actions={actions}
        loadPayload={loadPayload}
      />
    </div>
  );
}
