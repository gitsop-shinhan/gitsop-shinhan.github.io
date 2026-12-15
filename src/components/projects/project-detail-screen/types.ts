import type { BreadcrumbItemInput } from '@/components/common/breadcrumb';

export interface ProjectDetailInfoItem {
  label: string;
  value: string;
}

export interface ProjectDetailRoleOption {
  value: string;
  label: string;
}

export interface ProjectDetailMemberItem {
  key: string;
  name: string;
  userId: string;
  avatarSrc?: string;
  role: string;
  roleLabel?: string;
}

export interface ProjectDetailScreenData {
  breadcrumbItems: BreadcrumbItemInput[];
  title: string;
  projectCode: string;
  pmsIdLabel: string;
  pmsIdValue: string;
  metaItems: string[];
  canEdit: boolean;
  headerActionType?: 'none' | 'edit' | 'syncItbpi';
  isSyncingFromItbpi?: boolean;
  infoItems: ProjectDetailInfoItem[];
  description?: string;
  selectedMemberRole: string;
  memberRoleOptions: ProjectDetailRoleOption[];
  memberSearchValue: string;
  memberCount: number;
  memberErrorMessage?: string;
  members: ProjectDetailMemberItem[];
  isMemberLoading?: boolean;
  hasMoreMembers?: boolean;
  errorMessage?: string;
}
