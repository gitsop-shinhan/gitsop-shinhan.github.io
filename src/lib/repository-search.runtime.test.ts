import assert from 'node:assert/strict';
import test from 'node:test';
import type { QueryClient } from '@tanstack/react-query';
import { createRepositorySearchDataActions } from './repository-search.ts';

const createQueryClientStub = ({
  callKeys,
}: {
  callKeys: Array<readonly unknown[]>;
}) => ({
  fetchQuery: async ({
    queryKey,
  }: {
    queryKey: readonly unknown[];
  }) => {
    callKeys.push(queryKey);

    const [root, , id] = queryKey;

    if (root === 'gitGroups') {
      return {
        result: {
          groups: [
            { id: 1, name: 'Platform' },
            { id: 2, name: 'Shared' },
          ],
        },
      };
    }

    if (root === 'gitSubGroups' && id === 1) {
      return {
        result: {
          subgroups: [
            { id: 11, name: 'FrontEnd' },
            { id: 12, name: 'BackEnd' },
          ],
        },
      };
    }

    if (root === 'gitSubGroups' && id === 2) {
      return {
        result: {
          subgroups: [
            { id: 21, name: 'Common' },
          ],
        },
      };
    }

    if (root === 'gitProjects' && id === 1) {
      return {
        result: {
          projects: [
            {
              id: 101,
              name: 'GitSOP-Web',
              description: 'root project',
              created_at: '2026-03-31T09:00:00+09:00',
              last_activity_at: '2026-03-31T09:00:00+09:00',
            },
          ],
        },
      };
    }

    if (root === 'gitProjects' && id === 11) {
      return {
        result: {
          projects: [
            {
              id: 202,
              name: 'git-ui',
              description: 'sub project',
              created_at: '2026-03-31T09:00:00+09:00',
              last_activity_at: '2026-03-31T09:00:00+09:00',
            },
          ],
        },
      };
    }

    if (root === 'gitProjects' && id === 12) {
      return {
        result: {
          projects: [
            {
              id: 212,
              name: 'git-api',
              description: 'backend project',
              created_at: '2026-03-31T09:00:00+09:00',
              last_activity_at: '2026-03-31T09:00:00+09:00',
            },
          ],
        },
      };
    }

    if (root === 'gitProjects' && id === 21) {
      return {
        result: {
          projects: [
            {
              id: 221,
              name: 'shared-lib',
              description: 'shared project',
              created_at: '2026-03-31T09:00:00+09:00',
              last_activity_at: '2026-03-31T09:00:00+09:00',
            },
          ],
        },
      };
    }

    throw new Error(`Unexpected query key: ${JSON.stringify(queryKey)}`);
  },
}) as unknown as QueryClient;

test('preloadFullSnapshot reuses the root snapshot loaded by preloadRootSnapshot', async () => {
  const callKeys: Array<readonly unknown[]> = [];
  const actions = createRepositorySearchDataActions({
    organizationCode: 'Gitlab',
    queryClient: createQueryClientStub({ callKeys }),
  });

  const rootSnapshotResult = await actions.preloadRootSnapshot();
  const fullSnapshotResult = await actions.preloadFullSnapshot();

  assert.equal(rootSnapshotResult.phase, 'root');
  assert.equal(fullSnapshotResult.phase, 'full');
  assert.deepEqual(
    callKeys.map(([root, , id]) => [root, id ?? null]),
    [
      ['gitGroups', null],
      ['gitSubGroups', 1],
      ['gitProjects', 1],
      ['gitSubGroups', 2],
      ['gitProjects', 2],
      ['gitProjects', 11],
      ['gitProjects', 12],
      ['gitProjects', 21],
    ],
  );
});

test('preloadRootSnapshot only loads the root group list when full snapshot is not requested', async () => {
  const callKeys: Array<readonly unknown[]> = [];
  const actions = createRepositorySearchDataActions({
    organizationCode: 'Gitlab',
    queryClient: createQueryClientStub({ callKeys }),
  });

  const rootSnapshotResult = await actions.preloadRootSnapshot();

  assert.equal(rootSnapshotResult.phase, 'root');
  assert.deepEqual(
    rootSnapshotResult.snapshot,
    {
      rootGroups: [
        { id: 1, name: 'Platform' },
        { id: 2, name: 'Shared' },
      ],
      subGroups: [],
      repositories: [],
    },
  );
  assert.deepEqual(
    callKeys.map(([root, , id]) => [root, id ?? null]),
    [
      ['gitGroups', null],
    ],
  );
});

test('preloadDrillDownSnapshot only loads the selected root group subtree', async () => {
  const callKeys: Array<readonly unknown[]> = [];
  const actions = createRepositorySearchDataActions({
    organizationCode: 'Gitlab',
    queryClient: createQueryClientStub({ callKeys }),
  });

  const drillDownSnapshotResult = await actions.preloadDrillDownSnapshot({
    level: 'rootGroup',
    rootGroupId: 1,
    rootGroupName: 'Platform',
  });

  assert.equal(drillDownSnapshotResult.phase, 'partial');
  assert.deepEqual(
    callKeys.map(([root, , id]) => [root, id ?? null]),
    [
      ['gitGroups', null],
      ['gitSubGroups', 1],
      ['gitProjects', 1],
    ],
  );
  assert.deepEqual(
    drillDownSnapshotResult.snapshot,
    {
      rootGroups: [
        { id: 1, name: 'Platform' },
        { id: 2, name: 'Shared' },
      ],
      subGroups: [
        { id: 12, name: 'BackEnd', rootGroupId: 1, rootGroupName: 'Platform' },
        { id: 11, name: 'FrontEnd', rootGroupId: 1, rootGroupName: 'Platform' },
      ],
      repositories: [
        {
          id: 101,
          name: 'GitSOP-Web',
          rootGroupName: 'Platform',
          subGroupName: '',
          description: 'root project',
          createdAt: '2026-03-31T09:00:00+09:00',
          lastActivityAt: '2026-03-31T09:00:00+09:00',
        },
      ],
    },
  );
});

test('preloadDrillDownSnapshot reuses the selected root group data when loading a subgroup', async () => {
  const callKeys: Array<readonly unknown[]> = [];
  const actions = createRepositorySearchDataActions({
    organizationCode: 'Gitlab',
    queryClient: createQueryClientStub({ callKeys }),
  });

  await actions.preloadDrillDownSnapshot({
    level: 'rootGroup',
    rootGroupId: 1,
    rootGroupName: 'Platform',
  });

  const drillDownSnapshotResult = await actions.preloadDrillDownSnapshot({
    level: 'subGroup',
    rootGroupId: 1,
    rootGroupName: 'Platform',
    subGroupId: 11,
    subGroupName: 'FrontEnd',
  });

  assert.equal(drillDownSnapshotResult.phase, 'partial');
  assert.deepEqual(
    callKeys.map(([root, , id]) => [root, id ?? null]),
    [
      ['gitGroups', null],
      ['gitSubGroups', 1],
      ['gitProjects', 1],
      ['gitProjects', 11],
    ],
  );
  assert.deepEqual(
    drillDownSnapshotResult.snapshot.repositories,
    [
      {
        id: 101,
        name: 'GitSOP-Web',
        rootGroupName: 'Platform',
        subGroupName: '',
        description: 'root project',
        createdAt: '2026-03-31T09:00:00+09:00',
        lastActivityAt: '2026-03-31T09:00:00+09:00',
      },
      {
        id: 202,
        name: 'git-ui',
        rootGroupName: 'Platform',
        subGroupName: 'FrontEnd',
        description: 'sub project',
        createdAt: '2026-03-31T09:00:00+09:00',
        lastActivityAt: '2026-03-31T09:00:00+09:00',
      },
    ],
  );
});
