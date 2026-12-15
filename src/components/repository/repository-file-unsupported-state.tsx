'use client';

import Image from 'next/image';
import { Flex, Typography } from 'antd';
import unsupportedImage from '@/assets/images/repo-deployments-placeholder.png';

export interface RepositoryFileUnsupportedStateProps {
  description: string;
}

export default function RepositoryFileUnsupportedState({
  description,
}: RepositoryFileUnsupportedStateProps) {
  return (
    <Flex
      vertical
      align="center"
      gap={8}
      style={{ padding: '24px 0 28px', textAlign: 'center' }}
    >
      <div style={{ position: 'relative', width: 176, height: 194 }}>
        <Image
          src={unsupportedImage}
          alt='지원하지 않는 파일 형식 안내'
          fill
          sizes='176px'
          priority
          style={{ objectFit: 'contain' }}
        />
      </div>
      <Typography.Text
        type="secondary"
        style={{ maxWidth: 280, lineHeight: '22px' }}
      >
        {description}
      </Typography.Text>
    </Flex>
  );
}
