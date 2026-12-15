'use client';

import { Breadcrumb, Button, Empty, Flex, Input, Select, Spin, Typography } from 'antd';
import { toAntdBreadcrumbItems } from '@/components/common/breadcrumb';
import { PlusOutlined, DownOutlined, UpOutlined, SearchOutlined, LoadingOutlined } from '@/components/common/icons';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import MemberListItem from './MemberListItem';
import MemberDeleteSuccessToast from './MemberDeleteSuccessToast';
import { useGroupMembersPage } from '../_hooks/useGroupMembersPage';
import styles from '../page.module.css';

const { Title, Text } = Typography;

export default function GroupMembersPageContent() {
  const {
    contextHolder,
    t,
    isManager,
    subCode,
    breadcrumbItems,
    deletedMemberToast,
    showAddPanel,
    setShowAddPanel,
    isMembersUpdating,
    pendingMembers,
    handleAddButtonClick,
    candidateOptions,
    selectedCandidate,
    candidateSearchText,
    isCandidateDropdownOpen,
    setIsCandidateDropdownOpen,
    isCandidateSearching,
    isCandidateKeywordEntered,
    handleCandidateSearch,
    handleCandidateInputKeyDown,
    handleCandidateChange,
    handleRemovePendingMember,
    roleFilter,
    setRoleFilter,
    roleOptions,
    sortDropdownOpen,
    setSortDropdownOpen,
    handleMemberSearch,
    handleMemberSearchInputChange,
    filteredMembers,
    isMemberListLoading,
    handleRemoveMember,
  } = useGroupMembersPage();

  return (
    <div className={`${styles.page} content-1064-fixed`}>
      {contextHolder}

      <div className={styles.breadcrumb}>
        <Breadcrumb items={toAntdBreadcrumbItems(breadcrumbItems)} />
      </div>

      {deletedMemberToast ? (
        <MemberDeleteSuccessToast
          memberName={deletedMemberToast.memberName}
          groupName={deletedMemberToast.groupName}
        />
      ) : null}

      <Flex justify='space-between' align='center' className={styles.pageHeader}>
        <Title level={2} className={styles.pageTitle}>
          {t('pageTitle', { groupName: subCode })}
        </Title>
        {isManager && !showAddPanel ? (
          <Button
            type='primary'
            icon={<PlusOutlined />}
            onClick={() => {
              setShowAddPanel(true);
            }}
          >
            {t('addMember')}
          </Button>
        ) : null}
      </Flex>

      {isManager && showAddPanel ? (
        <section className={styles.addPanel}>
          <Flex justify='space-between' align='center' className={styles.sectionHeader}>
            <Title level={5} className={styles.sectionTitle}>
              {t('addMember')}
            </Title>
            <Button
              icon={isMembersUpdating ? <LoadingOutlined /> : undefined}
              aria-busy={isMembersUpdating}
              onClick={handleAddButtonClick}
              disabled={isMembersUpdating || pendingMembers.length === 0}
            >
              {isMembersUpdating ? t('addButtonLoading') : t('addButton')}
            </Button>
          </Flex>

          <Select
            id='group-members-candidate-select'
            showSearch
            filterOption={false}
            placeholder={t('addSearchPlaceholder')}
            className={styles.candidateSelect}
            prefix={(
              <SearchOutlined
                className={styles.selectPrefixIcon}
                color='var(--ant-color-icon)'
              />
            )}
            suffixIcon={(
              isCandidateDropdownOpen
                ? <UpOutlined style={{ fontSize: 16 }} />
                : <DownOutlined style={{ fontSize: 16 }} />
            )}
            options={candidateOptions}
            value={selectedCandidate ?? null}
            searchValue={candidateSearchText}
            open={isCandidateDropdownOpen}
            loading={isCandidateSearching}
            notFoundContent={isCandidateKeywordEntered ? t('noMembers') : null}
            onOpenChange={setIsCandidateDropdownOpen}
            onSearch={handleCandidateSearch}
            onInputKeyDown={handleCandidateInputKeyDown}
            onChange={handleCandidateChange}
          />

          <Title level={5} className={styles.sectionTitle}>
            {t('pendingSectionTitle', { count: pendingMembers.length })}
          </Title>

          <div className={styles.pendingList}>
            {pendingMembers.length === 0 ? (
              <Flex justify='center' align='center' className={styles.pendingEmpty}>
                <Text type='secondary'>
                  {t('noPendingMembers')}
                </Text>
              </Flex>
            ) : (
              pendingMembers.map((member, index) => (
                <MemberListItem
                  key={member.userId}
                  member={member}
                  actionType='close'
                  showDivider={index < pendingMembers.length - 1}
                  disabled={isMembersUpdating}
                  onRemove={() => {
                    handleRemovePendingMember(member.userId);
                  }}
                />
              ))
            )}
          </div>
        </section>
      ) : null}

      <section className={styles.membersSection}>
        <Title level={5} className={styles.sectionTitle}>
          {t('sectionTitle', { groupName: subCode, count: filteredMembers.length })}
        </Title>

        <Flex justify='space-between' align='center' gap={20} className={styles.filterRow}>
          <Select
            id='group-members-role-filter'
            value={roleFilter}
            onChange={setRoleFilter}
            options={roleOptions}
            className={styles.roleFilter}
            onOpenChange={setSortDropdownOpen}
            suffixIcon={(
              sortDropdownOpen
                ? <UpOutlined style={{ fontSize: 16 }} />
                : <DownOutlined style={{ fontSize: 16 }} />
            )}
          />
          <Input.Search
            placeholder={t('searchPlaceholder')}
            className={styles.memberSearch}
            allowClear
            onSearch={handleMemberSearch}
            onChange={(event) => {
              handleMemberSearchInputChange(event.target.value);
            }}
          />
        </Flex>

        <div className={styles.memberList}>
          {isMemberListLoading ? (
            <Flex justify='center' align='center' className={styles.centerState}>
              <Spin size='large' />
            </Flex>
          ) : filteredMembers.length === 0 ? (
            <Flex justify='center' align='center' className={styles.centerState}>
              <Empty image={(<RepositoryEmptyStateImage />)} description={<Text>{t('noMembers')}</Text>} />
            </Flex>
          ) : (
            filteredMembers.map((member, index) => (
              <MemberListItem
                key={member.userId}
                member={member}
                groupName={subCode}
                actionType={isManager ? 'menu' : undefined}
                onRemove={isManager ? handleRemoveMember : undefined}
                disabled={isMembersUpdating}
                showDivider={index < filteredMembers.length - 1}
              />
            ))
          )}
        </div>
      </section>
    </div>
  );
}
