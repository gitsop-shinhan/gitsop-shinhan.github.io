'use client';

import { Button, Flex, Typography, theme } from 'antd';
import {
  SEARCH_EXPERIMENT_OPTIONS,
  type SearchExperimentMode,
} from '@/lib/utils/search-experiment';

type SearchExperimentControlProps = {
  activeMode: SearchExperimentMode;
  onModeChange: (nextMode: SearchExperimentMode) => void;
  onClose: () => void;
};

export default function SearchExperimentControl({
  activeMode,
  onModeChange,
  onClose,
}: SearchExperimentControlProps) {
  const { token } = theme.useToken();

  return (
    <div
      style={{
        position: 'fixed',
        right: token.marginLG,
        bottom: token.marginLG,
        zIndex: 140,
        padding: token.paddingSM,
        border: `1px solid ${token.colorBorderSecondary}`,
        borderRadius: token.borderRadiusLG,
        background: token.colorBgElevated,
        boxShadow: token.boxShadowSecondary,
      }}
    >
      <Flex vertical gap={8}>
        <Flex align="center" justify="space-between" gap={8}>
          <Typography.Text strong style={{ fontSize: token.fontSizeSM }}>
            Search Exp
          </Typography.Text>
          <Button type="text" size="small" onClick={onClose}>
            끄기
          </Button>
        </Flex>

        <Flex gap={4} style={{ flexWrap: 'wrap' }}>
          {SEARCH_EXPERIMENT_OPTIONS.map((option) => (
            <Button
              key={option.value}
              size="small"
              type={activeMode === option.value ? 'primary' : 'default'}
              onClick={() => onModeChange(option.value)}
            >
              {option.label}
            </Button>
          ))}
        </Flex>
      </Flex>
    </div>
  );
}
