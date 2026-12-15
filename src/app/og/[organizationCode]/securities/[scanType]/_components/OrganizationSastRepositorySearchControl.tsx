'use client';

import GroupSearchDropdown from '@/app/og/[organizationCode]/groups/_components/GroupSearchDropdown';
import type { GroupSearchActions } from '@/app/og/[organizationCode]/groups/_actions/group-search.actions';

type OrganizationSastRepositorySearchControlProps = {
  actions: GroupSearchActions;
};

export default function OrganizationSastRepositorySearchControl({
  actions,
}: OrganizationSastRepositorySearchControlProps) {
  return (
    <GroupSearchDropdown
      actions={actions}
      minimumSearchLength={3}
      emptyFocusMode='rootBrowse'
      enterKeyMode='selectFirstVisibleRepository'
      searchGroupSelectionMode='drillDown'
    />
  );
}
