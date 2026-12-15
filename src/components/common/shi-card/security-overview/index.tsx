'use client';

import { Card, Flex, Typography, theme } from 'antd';
import ShiIcon_SecuritySeverityMarker from '@/components/common/shi-icon/security-severity-marker';
import type { ShiIconSecuritySeverityLevel } from '@/components/common/shi-icon/security-severity-marker';

const { Text } = Typography;

export interface ShiCardSecurityOverviewProps {
  level: ShiIconSecuritySeverityLevel;
  label: string;
  count: number;
  className?: string;
}

export default function ShiCard_SecurityOverview({
  level,
  label,
  count,
  className,
}: ShiCardSecurityOverviewProps) {
  const { token } = theme.useToken();

  return (
    <Card
      className={className}
      styles={{
        body: {
          padding: 0,
        },
      }}
      style={{
        width: '100%',
        borderColor: token.colorBorderSecondary,
        borderRadius: token.borderRadiusLG,
        overflow: 'hidden',
        background: token.colorBgContainer,
        boxShadow: 'none',
      }}
    >
      <Flex
        align="center"
        justify="center"
        gap={token.marginXS}
        style={{
          minHeight: 40,
          paddingInline: token.paddingSM,
          background: token.colorFillAlter,
          borderBottom: `${token.lineWidth}px solid ${token.colorBorderSecondary}`,
        }}
      >
        <ShiIcon_SecuritySeverityMarker level={level} size={12} />
        <Text
          style={{
            color: token.colorText,
            fontSize: token.fontSizeSM,
            lineHeight: `${Math.round(token.fontSizeSM * token.lineHeightSM)}px`,
          }}
        >
          {label}
        </Text>
      </Flex>
      <Flex
        align="center"
        justify="center"
        style={{
          minHeight: 42,
          paddingInline: token.paddingSM,
          background: token.colorBgBase,
        }}
      >
        <Text
          style={{
            color: token.colorText,
            fontSize: token.fontSizeLG,
            lineHeight: `${Math.round(token.fontSizeLG * token.lineHeightLG)}px`,
            fontWeight: token.fontWeightStrong,
          }}
        >
          {count}
        </Text>
      </Flex>
    </Card>
  );
}
