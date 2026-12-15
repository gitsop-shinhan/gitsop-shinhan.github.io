'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Breadcrumb,
  Button,
  Card,
  Divider,
  Empty,
  Flex,
  Input,
  Result,
  Select,
  Spin,
  Space,
  Table,
  Typography,
  theme,
} from 'antd';
import {
  EditOutlined,
  SearchOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import { DownOutlined, UpOutlined } from '@/components/common/icons';
import { useTranslations } from 'next-intl';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import ProfileAvatar from '@/components/common/profile-avatar';
import ShiTagIdLabel from '@/components/common/shi-tag/id-label';
import { useThemeOverride } from '@/lib/providers/theme-override-provider';
import lightFigmaTokens from '@/lib/theme/figmaTokens.json';
import darkFigmaTokens from '@/lib/theme/figmaTokens.dark.json';
import type { ProjectDetailScreenActions } from './actions';
import type { ProjectDetailScreenData } from './types';
import styles from './project-detail-screen.module.css';

type ProjectDetailScreenProps = {
  data: ProjectDetailScreenData;
  actions: ProjectDetailScreenActions;
};

const { Title } = Typography;
const { Paragraph, Text } = Typography;

type ButtonComponentTokens = {
  defaultColor?: string;
};

const PROJECT_DETAIL_BACK_ICON = (
  <svg
    xmlns='http://www.w3.org/2000/svg'
    width='6'
    height='10'
    viewBox='0 0 6 10'
    fill='none'
    aria-hidden='true'
    className={styles.backButtonIcon}
  >
    <path
      d='M4.19526 0.195262C4.45561 -0.0650874 4.87762 -0.0650874 5.13797 0.195262C5.39832 0.455612 5.39832 0.877621 5.13797 1.13797L1.60932 4.66662L5.13797 8.19526C5.39832 8.45561 5.39832 8.87762 5.13797 9.13797C4.87762 9.39832 4.45561 9.39832 4.19526 9.13797L0.195262 5.13797C-0.0650874 4.87762 -0.0650874 4.45561 0.195262 4.19526L4.19526 0.195262Z'
      fill='currentColor'
    />
  </svg>
);

export default function ProjectDetailScreen({
  data,
  actions,
}: ProjectDetailScreenProps) {
  const tCommon = useTranslations('common');
  const memberLoadMoreSentinelRef = useRef<HTMLDivElement | null>(null);
  const memberLoadMoreLockRef = useRef(false);
  const t = useTranslations('repository.projectPage.detail');
  const { token } = theme.useToken();
  const { resolvedThemeMode } = useThemeOverride();
  const buttonComponentTokens: ButtonComponentTokens = resolvedThemeMode === 'dark'
    ? darkFigmaTokens.components.Button
    : lightFigmaTokens.components.Button;
  const memberRoleSelectIconColor = buttonComponentTokens.defaultColor ?? token.colorText;
  const [isMemberRoleDropdownOpen, setIsMemberRoleDropdownOpen] = useState(false);
  const memberRoleSuffixIcon = useMemo(() => (
    isMemberRoleDropdownOpen
      ? <UpOutlined style={{ fontSize: 16, color: memberRoleSelectIconColor }} />
      : <DownOutlined style={{ fontSize: 16, color: memberRoleSelectIconColor }} />
  ), [isMemberRoleDropdownOpen, memberRoleSelectIconColor]);
  const breadcrumbItems = data.breadcrumbItems.map((item) => ({
    title: item.label,
    href: item.href,
    onClick: item.onClick ? () => item.onClick?.() : undefined,
  }));
  const headerActionType = data.headerActionType ?? (data.canEdit ? 'edit' : 'none');
  const memberErrorDescription = data.memberErrorMessage === t('memberLoadFailed')
    ? undefined
    : data.memberErrorMessage;
  const memberColumns = [{
    key: 'member',
    dataIndex: 'key',
    render: (_: string, member: ProjectDetailScreenData['members'][number]) => (
      <div className={styles.memberRow}>
        <div className={styles.memberAvatarWrap}>
          <ProfileAvatar
            name={member.name || member.userId}
            avatarSrc={member.avatarSrc}
            size={36}
          />
        </div>
        <div className={styles.memberMeta}>
          <Text strong className={styles.memberName}>
            {member.name || member.userId}
          </Text>
          <Text type="secondary" className={styles.memberUserId}>
            {member.userId}
          </Text>
        </div>
      </div>
    ),
    onCell: (_: ProjectDetailScreenData['members'][number], index?: number) => ({
      className: typeof index === 'number' && index === data.members.length - 1
        ? styles.memberCellLast
        : undefined,
    }),
  }];

  useEffect(() => {
    memberLoadMoreLockRef.current = false;
  }, [data.hasMoreMembers, data.members.length]);

  useEffect(() => {
    const sentinel = memberLoadMoreSentinelRef.current;
    if (!sentinel || !data.hasMoreMembers || data.isMemberLoading) {
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (!entry?.isIntersecting || memberLoadMoreLockRef.current) {
        return;
      }

      memberLoadMoreLockRef.current = true;
      void actions.onLoadMoreMembers();
    }, {
      rootMargin: '120px 0px',
    });

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [actions, data.hasMoreMembers, data.isMemberLoading]);

  if (data.errorMessage) {
    return (
      <div className={styles.screen}>
        <div className={styles.contentFixed}>
          <div className={styles.breadcrumbWrap}>
            <Breadcrumb items={breadcrumbItems} />
          </div>
          <Card>
            <Result
              status="error"
              title={t('loadFailed')}
              subTitle={data.errorMessage}
            />
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.screen}>
      <div className={styles.contentFixed}>
        <div className={styles.breadcrumbWrap}>
          <Breadcrumb items={breadcrumbItems} />
        </div>

        <header className={styles.headerArea}>
          <div className={styles.headerIdentity}>
            <div className={styles.titleGroup}>
              <div className={styles.titleRow}>
                <div className={styles.backButtonWrap}>
                  <Button
                    aria-label={t('backButton')}
                    icon={PROJECT_DETAIL_BACK_ICON}
                    shape='circle'
                    onClick={() => {
                      void actions.onBack();
                    }}
                  />
                </div>
                <Title level={2} className={styles.title}>
                  {data.title}
                </Title>
                <ShiTagIdLabel
                  kind="pms"
                  value={data.pmsIdValue}
                  ariaLabel={t('copyPmsIdButton', { id: data.pmsIdValue })}
                  className={styles.pmsIdTag}
                  onClick={() => {
                    void actions.onCopyPmsId();
                  }}
                />
              </div>
              {data.metaItems.length > 0 ? (
                <div className={styles.metaRow}>
                  <Space wrap separator={<Text type="secondary">·</Text>}>
                    {data.metaItems.map((item, index) => (
                      <Text key={`${item}-${index}`} type="secondary">
                        {item}
                      </Text>
                    ))}
                  </Space>
                </div>
              ) : null}
            </div>
          </div>

          <div className={styles.headerAction}>
            {headerActionType === 'edit' ? (
              <Button
                icon={<EditOutlined />}
                onClick={() => {
                  void actions.onEdit();
                }}
              >
                {t('editButton')}
              </Button>
            ) : null}

            {headerActionType === 'syncItbpi' ? (
              <Button
                icon={<SyncOutlined />}
                loading={data.isSyncingFromItbpi === true}
                onClick={() => {
                  void actions.onSyncFromItbpi();
                }}
              >
                {t('syncButtonLabel')}
              </Button>
            ) : null}
          </div>
        </header>

        <Divider
          className={styles.sectionDivider}
          style={{
            marginTop: 'var(--ant-margin-xl)',
            marginBottom: 'var(--ant-margin-lg)',
          }}
        />

        <section className={styles.infoSection}>
          <table className={styles.infoTable}>
            <tbody>
              {data.infoItems.map((item) => (
                <tr key={item.label} className={styles.infoRow}>
                  <th scope='row' className={styles.infoLabelCell}>
                    <Text strong className={styles.infoLabel}>
                      {item.label}
                    </Text>
                  </th>
                  <td className={styles.infoValueCell}>
                    <Text className={styles.infoValue}>
                      {item.value}
                    </Text>
                  </td>
                </tr>
              ))}
              <tr className={styles.infoRow}>
                <th scope='row' className={styles.infoLabelCell}>
                  <Text strong className={styles.infoLabel}>
                    {t('projectDescriptionLabel')}
                  </Text>
                </th>
                <td className={styles.infoValueCell}>
                  <Paragraph className={styles.descriptionValue}>
                    {data.description?.trim() || t('emptyDescription')}
                  </Paragraph>
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        <Divider
          className={styles.sectionDivider}
          style={{
            marginTop: 'var(--ant-margin-xl)',
            marginBottom: 'var(--ant-margin-xl)',
          }}
        />

        <section className={styles.memberSection}>
          <div className={styles.sectionHeader}>
            <Title level={4} className={styles.sectionTitle}>
              {t('memberSectionTitle', { count: data.memberCount })}
            </Title>
          </div>

          {data.memberErrorMessage ? (
            <Alert
              type="warning"
              showIcon
              title={t('memberLoadFailed')}
              description={memberErrorDescription}
            />
          ) : null}

          <div className={styles.memberToolbar}>
            <div className={styles.memberToolbarStart}>
              <div className={styles.roleSelectWrap}>
                <Select
                  value={data.selectedMemberRole}
                  options={data.memberRoleOptions}
                  suffixIcon={memberRoleSuffixIcon}
                  onOpenChange={setIsMemberRoleDropdownOpen}
                  onChange={(value) => {
                    void actions.onChangeMemberRole(value);
                  }}
                />
              </div>
            </div>

            <div className={styles.memberToolbarEnd}>
              <div className={styles.searchInputWrap}>
                <Input.Search
                  allowClear
                  value={data.memberSearchValue}
                  className={styles.searchInput}
                  placeholder={t('memberSearchPlaceholder')}
                  enterButton={(
                    <Button
                      type='default'
                      icon={<SearchOutlined />}
                      aria-label={tCommon('search')}
                    />
                  )}
                  onChange={(event) => {
                    void actions.onChangeMemberSearch(event.target.value);
                  }}
                  onSearch={(value) => {
                    void actions.onChangeMemberSearch(value);
                  }}
                />
              </div>
            </div>
          </div>

          <div className={styles.memberListWrap}>
            {data.isMemberLoading ? (
              <div className={styles.memberState}>
                <Flex justify="center" align="center">
                  <Spin />
                </Flex>
              </div>
            ) : data.members.length === 0 ? (
              <div className={styles.memberState}>
                <Empty image={(<RepositoryEmptyStateImage />)} description={t('memberEmpty')} />
              </div>
            ) : (
              <Table
                className={styles.memberTable}
                columns={memberColumns}
                dataSource={data.members}
                pagination={false}
                rowKey="key"
                showHeader={false}
              />
            )}
          </div>
          {data.hasMoreMembers ? (
            <div ref={memberLoadMoreSentinelRef} className={styles.memberLoadMoreSentinel} aria-hidden />
          ) : null}
        </section>
      </div>
    </div>
  );
}
