import type { ReactNode } from 'react';
import { useMemo, useState } from 'react';
import { Avatar, Card, Flex, Typography } from 'antd';
import AsyncSearchSelect from '../../components/common/async-search-select';
import type { AsyncSearchSelectProps } from '../../components/common/async-search-select';

type UserItem = {
  id: number;
  name: string;
  username: string;
  role: string;
};

type StoryArgs = AsyncSearchSelectProps<UserItem> & {
  containerWidth: number;
  maxWidth: number;
};

const createUsers = (): UserItem[] => [
  { id: 1, name: 'Yuna Park', username: 'yuna', role: 'Frontend Engineer' },
  { id: 2, name: 'Minho Lee', username: 'minho', role: 'Backend Engineer' },
  { id: 3, name: 'Jae Kim', username: 'jae', role: 'Product Designer' },
  { id: 4, name: 'Soojin Han', username: 'soojin', role: 'QA Engineer' },
  { id: 5, name: 'Daniel Choi', username: 'daniel', role: 'Platform Engineer' },
  { id: 6, name: 'Mina Jung', username: 'mina', role: 'Product Manager' },
  { id: 7, name: 'Chris Lee', username: 'chris', role: 'Mobile Engineer' },
  { id: 8, name: 'Hana Kim', username: 'hana', role: 'Data Analyst' },
  { id: 9, name: 'Eunji Park', username: 'eunji', role: 'Security Engineer' },
  { id: 10, name: 'Sungmin Oh', username: 'sungmin', role: 'DevOps Engineer' },
  { id: 11, name: 'Ari Kang', username: 'ari', role: 'Frontend Engineer' },
  { id: 12, name: 'Leo Park', username: 'leo', role: 'Backend Engineer' },
  { id: 13, name: 'Jin Seo', username: 'jin', role: 'Product Designer' },
  { id: 14, name: 'Yuri Lim', username: 'yuri', role: 'QA Engineer' },
  { id: 15, name: 'Noah Shin', username: 'noah', role: 'Site Reliability Engineer' },
  { id: 16, name: 'Grace Lee', username: 'grace', role: 'AI Engineer' },
  { id: 17, name: 'Ryan Kim', username: 'ryan', role: 'Solutions Architect' },
  { id: 18, name: 'Hayeon Lee', username: 'hayeon', role: 'Product Manager' },
  { id: 19, name: 'Jisoo Park', username: 'jisoo', role: 'UX Researcher' },
  { id: 20, name: 'Seojun Yoo', username: 'seojun', role: 'Data Engineer' },
];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const meta = {
  title: 'Common/AsyncSearchSelect',
  component: AsyncSearchSelect,
  parameters: {
    layout: 'fullscreen',
  },
  args: {
    mode: 'multiple',
    maxCount: 15,
    minSearchLength: 1,
    debounceMs: 250,
    openOnFocus: true,
    allowClear: true,
    placeholder: 'Search reviewers',
    dropdownMatchSelectWidth: true,
    containerWidth: 920,
    maxWidth: 720,
  },
  argTypes: {
    containerWidth: {
      control: { type: 'range', min: 320, max: 1400, step: 20 },
    },
    maxWidth: {
      control: { type: 'range', min: 320, max: 1200, step: 20 },
    },
  },
} as const;

export default meta;

const useUserData = () => {
  const users = useMemo(() => createUsers(), []);
  const userById = useMemo(() => new Map(users.map((user) => [user.id, user])), [users]);

  const loadOptions = async (query: string) => {
    await wait(350);
    const normalized = query.trim().toLowerCase();
    return users
      .filter((user) =>
        [user.name, user.username, user.role].some((value) => value.toLowerCase().includes(normalized)),
      )
      .slice(0, 20);
  };

  const resolveSelected = async (ids: Array<string | number>) => {
    await wait(250);
    return ids.map((id) => userById.get(Number(id))).filter((item): item is UserItem => Boolean(item));
  };

  return { users, loadOptions, resolveSelected };
};

const renderUserOption = (user: UserItem) => (
  <Flex align="center" gap={12}>
    <Avatar size={28}>{user.name.charAt(0)}</Avatar>
    <Flex vertical>
      <Typography.Text>{user.name}</Typography.Text>
      <Typography.Text type="secondary" style={{ fontSize: 12 }}>
        @{user.username} · {user.role}
      </Typography.Text>
    </Flex>
  </Flex>
);

const StoryLayout = ({ containerWidth, maxWidth, children }: { containerWidth: number; maxWidth: number; children: ReactNode }) => (
  <Flex
    vertical
    style={{
      width: '100%',
      minHeight: '100vh',
      padding: 24,
      background: '#f5f5f7',
    }}
  >
    <div
      style={{
        width: containerWidth,
        maxWidth: '100%',
        margin: '0 auto',
      }}
    >
      <Card
        style={{
          width: '100%',
          maxWidth,
          margin: '0 auto',
          borderRadius: 16,
        }}
        styles={{ body: { padding: 16 } }}
      >
        {children}
      </Card>
    </div>
  </Flex>
);

export const Playground = (args: StoryArgs) => {
  const { containerWidth, maxWidth, ...selectProps } = args;
  const [selectedIds, setSelectedIds] = useState<Array<string | number>>([1, 2]);
  const { loadOptions, resolveSelected } = useUserData();

  return (
    <StoryLayout containerWidth={containerWidth} maxWidth={maxWidth}>
      <Flex vertical gap={12}>
        <Flex justify="space-between" align="center">
          <Typography.Text strong>Async Search Select</Typography.Text>
          <Typography.Text type="secondary">
            Container: {containerWidth}px · Max: {maxWidth}px
          </Typography.Text>
        </Flex>
        <Typography.Text type="secondary">
          Type at least 1 character to trigger async search.
        </Typography.Text>
        <AsyncSearchSelect<UserItem>
          {...selectProps}
          selectedIds={selectedIds}
          loadOptions={loadOptions}
          resolveSelected={resolveSelected}
          getKey={(user) => user.id}
          renderOption={renderUserOption}
          onChangeIds={setSelectedIds}
          onSelectItem={(user) => console.log('selected', user)}
        />
      </Flex>
    </StoryLayout>
  );
};

export const CompactTags = (args: StoryArgs) => {
  const { containerWidth, maxWidth, ...selectProps } = args;
  const [selectedIds, setSelectedIds] = useState<Array<string | number>>([3, 6, 10]);
  const { loadOptions, resolveSelected } = useUserData();

  return (
    <StoryLayout containerWidth={containerWidth} maxWidth={maxWidth}>
      <Flex vertical gap={12}>
        <Flex justify="space-between" align="center">
          <Typography.Text strong>Compact Tag Preview</Typography.Text>
          <Typography.Text type="secondary">Name-only tags</Typography.Text>
        </Flex>
        <AsyncSearchSelect<UserItem>
          {...selectProps}
          selectedIds={selectedIds}
          loadOptions={loadOptions}
          resolveSelected={resolveSelected}
          getKey={(user) => user.id}
          renderOption={renderUserOption}
          renderTag={(item, id) => (
            <Typography.Text style={{ fontSize: 12 }}>
              {item?.name ?? String(id)}
            </Typography.Text>
          )}
          onChangeIds={setSelectedIds}
        />
      </Flex>
    </StoryLayout>
  );
};

export const Disabled = (args: StoryArgs) => {
  const { containerWidth, maxWidth, ...selectProps } = args;
  const [selectedIds, setSelectedIds] = useState<Array<string | number>>([2, 4]);
  const { loadOptions, resolveSelected } = useUserData();

  return (
    <StoryLayout containerWidth={containerWidth} maxWidth={maxWidth}>
      <Flex vertical gap={12}>
        <Flex justify="space-between" align="center">
          <Typography.Text strong>Disabled State</Typography.Text>
          <Typography.Text type="secondary">Tags cannot be edited</Typography.Text>
        </Flex>
        <AsyncSearchSelect<UserItem>
          {...selectProps}
          disabled
          selectedIds={selectedIds}
          loadOptions={loadOptions}
          resolveSelected={resolveSelected}
          getKey={(user) => user.id}
          renderOption={renderUserOption}
          renderTag={(item, id) => (
            <Typography.Text style={{ fontSize: 12 }}>
              {item?.name ?? String(id)}
            </Typography.Text>
          )}
          onChangeIds={setSelectedIds}
        />
      </Flex>
    </StoryLayout>
  );
};
