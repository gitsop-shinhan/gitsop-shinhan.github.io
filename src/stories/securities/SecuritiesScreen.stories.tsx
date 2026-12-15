import { useEffect, useRef } from 'react';
import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import SecuritiesScreen from '@/components/securities/securities-screen';
import { securitiesScenarios } from '../scenarios/securities.scenarios';

const meta = {
  title: 'Routes/Securities/Screen',
  component: SecuritiesScreen,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof SecuritiesScreen>;

export default meta;

type Story = StoryObj<typeof SecuritiesScreen>;

function OpenRunDialogStory(args: ComponentProps<typeof SecuritiesScreen>) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trigger = rootRef.current?.querySelector('button.ant-btn-primary');
    if (trigger instanceof HTMLButtonElement) {
      trigger.click();
    }
  }, []);

  return (
    <div ref={rootRef}>
      <SecuritiesScreen {...args} />
    </div>
  );
}

export const HappyPath: Story = {
  args: securitiesScenarios.happyPath,
};

export const OrganizationView: Story = {
  args: securitiesScenarios.organizationView,
};

export const EmptyResult: Story = {
  args: securitiesScenarios.emptyResult,
};

export const BoxedEmptyResult: Story = {
  args: securitiesScenarios.boxedEmptyResult,
};

export const RepositoryUnselected: Story = {
  args: securitiesScenarios.repositoryUnselected,
};

export const Error: Story = {
  args: securitiesScenarios.error,
};

export const SlowNetwork: Story = {
  args: securitiesScenarios.slowNetwork,
};

export const RunDialog: Story = {
  args: securitiesScenarios.happyPath,
  render: (args) => <OpenRunDialogStory {...args} />,
};
