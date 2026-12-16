'use client';

import { useTranslations } from 'next-intl';
import { Button, Flex, Typography, theme } from 'antd';
import {
  SEARCH_EXPERIMENT_MODES,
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
  const t = useTranslations('common');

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
            {t('close')}
          </Button>
        </Flex>

        <Flex gap={4} style={{ flexWrap: 'wrap' }}>
          {SEARCH_EXPERIMENT_MODES.map((mode) => (
            <Button
              key={mode}
              size="small"
              type={activeMode === mode ? 'primary' : 'default'}
              onClick={() => onModeChange(mode)}
            >
              {t('searchExperiment.' + mode)}
            </Button>
          ))}
        </Flex>
      </Flex>
    </div>
  );
}
