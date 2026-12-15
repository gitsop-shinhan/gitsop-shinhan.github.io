import type { Meta, StoryObj } from '@storybook/react';
import { Card, Empty, Flex, Space, Typography } from 'antd';
import { AppIcon, QuestionCircleOutlined, appIconNames, resolveAppIcon } from '@/components/common/icons';
import type { AppIconsScenario } from '../scenarios/appIcons.scenarios';
import { appIconsScenarios } from '../scenarios/appIcons.scenarios';

const { Text } = Typography;

const IconGallery = ({ icons }: { icons: string[] }) => {
  if (icons.length === 0) {
    return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No icons" />;
  }

  return (
    <Flex wrap gap={12}>
      {icons.map((name) => {
        const IconComponent = resolveAppIcon(name, 'QuestionCircleOutlined');

        return (
          <Card key={name} size="small" style={{ width: 120 }}>
            <Space direction="vertical" size={8} style={{ width: '100%', alignItems: 'center' }}>
              <IconComponent style={{ fontSize: 20, color: 'var(--color-text-primary, #1f1f1f)' }} />
              <Text style={{ fontSize: 12, textAlign: 'center' }}>{name}</Text>
            </Space>
          </Card>
        );
      })}
    </Flex>
  );
};

const meta = {
  title: 'Common/AppIcons',
  parameters: {
    layout: 'fullscreen',
  },
  render: ({ primaryIcons, extraIcons, fallbackName }: AppIconsScenario) => {
    const FallbackIcon = resolveAppIcon(fallbackName, 'QuestionCircleOutlined');

    return (
      <div style={{ padding: 24, background: '#f5f5f7', minHeight: '100vh' }}>
        <Space direction="vertical" size={24} style={{ width: '100%' }}>
          <Card title="Primary Icons" style={{ borderRadius: 16 }}>
            <IconGallery icons={primaryIcons} />
          </Card>
          <Card title="Extra Icons" style={{ borderRadius: 16 }}>
            <IconGallery icons={extraIcons} />
          </Card>
          <Card title={`All Registered Icons (${appIconNames.length})`} style={{ borderRadius: 16 }}>
            <IconGallery icons={appIconNames} />
          </Card>
          <Card title="Fallback" style={{ borderRadius: 16 }}>
            <Space direction="vertical" size={12}>
              <Text code>{fallbackName}</Text>
              <Space align="center" size={8}>
                <AppIcon name="QuestionCircleOutlined" style={{ fontSize: 20 }} />
                <QuestionCircleOutlined style={{ fontSize: 20 }} />
                <FallbackIcon style={{ fontSize: 20 }} />
              </Space>
            </Space>
          </Card>
        </Space>
      </div>
    );
  },
} satisfies Meta<AppIconsScenario>;

export default meta;

type Story = StoryObj<AppIconsScenario>;

export const HappyPath: Story = {
  args: appIconsScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: appIconsScenarios.emptyResult,
};

export const Error: Story = {
  args: appIconsScenarios.error,
};
