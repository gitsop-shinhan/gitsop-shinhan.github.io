import type { QueryClient } from '@tanstack/react-query';
import {
  createRepositorySearchDataActions,
  type RepositorySearchDataActions,
  type RepositorySearchSectionKey,
  type RepositorySearchSelectableItem,
} from '@/lib/repository-search';

export type GroupSearchProjectSelection = {
  id: number;
  name: string;
  rootGroupName?: string;
  subGroupName?: string;
};

export type GroupSearchActions = RepositorySearchDataActions & {
  onSelectItem: (item: RepositorySearchSelectableItem) => void;
  onViewAll: (section: RepositorySearchSectionKey, query: string) => void;
  onSubmitSearch?: (query: string) => void;
  onClearSearch?: () => void;
};

type CreateGroupSearchActionsParams = {
  organizationCode: string;
  queryClient: QueryClient;
  navigate: (href: string) => void;
  onSelectProject?: (project: GroupSearchProjectSelection) => void;
};

const encodePathSegment = (value: string): string => encodeURIComponent(value);

export const createGroupSearchActions = ({
  organizationCode,
  queryClient,
  navigate,
  onSelectProject,
}: CreateGroupSearchActionsParams): GroupSearchActions => {
  const dataActions = createRepositorySearchDataActions({
    organizationCode,
    queryClient,
  });

  return {
    ...dataActions,
    onSelectItem: (item) => {
      if (item.type !== 'repository') return;

      if (onSelectProject) {
        onSelectProject({
          id: item.id,
          name: item.name,
          rootGroupName: item.rootGroupName,
          subGroupName: item.subGroupName,
        });
        return;
      }

      const subCode = item.subGroupName
        ? encodePathSegment(item.subGroupName)
        : '-';

      navigate(
        `/og/${encodePathSegment(organizationCode)}/groups/${encodePathSegment(item.rootGroupName)}/${subCode}/${encodePathSegment(item.name)}`,
      );
    },
    onViewAll: () => {},
  };
};
