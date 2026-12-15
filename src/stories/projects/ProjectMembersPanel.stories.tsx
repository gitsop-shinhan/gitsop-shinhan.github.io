import { useEffect } from 'react';
import { Form } from 'antd';
import type { Meta, StoryObj } from '@storybook/react';
import ProjectMembersPanel from '@/components/projects/project-members-panel';
import {
  projectMembersPanelScenarios,
  type ProjectMembersPanelScenario,
} from '../scenarios/projectMembersPanel.scenarios';

function ProjectMembersPanelStory({
  scenario,
}: {
  scenario: ProjectMembersPanelScenario;
}) {
  const [form] = Form.useForm<{ projectMembers?: string[] }>();

  useEffect(() => {
    form.setFieldsValue({
      projectMembers: scenario.initialMemberValues,
    });
  }, [form, scenario.initialMemberValues]);

  return (
    <div style={{ width: 389 }}>
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          projectMembers: scenario.initialMemberValues,
        }}
      >
        <ProjectMembersPanel {...scenario.args} />
      </Form>
    </div>
  );
}

const meta = {
  title: 'Projects/ProjectMembersPanel',
  component: ProjectMembersPanel,
  parameters: {
    layout: 'centered',
  },
} satisfies Meta<typeof ProjectMembersPanel>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HappyPath: Story = {
  args: projectMembersPanelScenarios.happyPath.args,
  render: () => <ProjectMembersPanelStory scenario={projectMembersPanelScenarios.happyPath} />,
};

export const EmptyResult: Story = {
  args: projectMembersPanelScenarios.emptyResult.args,
  render: () => <ProjectMembersPanelStory scenario={projectMembersPanelScenarios.emptyResult} />,
};

export const Error: Story = {
  args: projectMembersPanelScenarios.error.args,
  render: () => <ProjectMembersPanelStory scenario={projectMembersPanelScenarios.error} />,
};

export const SlowNetwork: Story = {
  args: projectMembersPanelScenarios.slowNetwork.args,
  render: () => <ProjectMembersPanelStory scenario={projectMembersPanelScenarios.slowNetwork} />,
};
