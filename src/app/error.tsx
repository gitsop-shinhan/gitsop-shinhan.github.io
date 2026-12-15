'use client';

import { sitePath } from '@/lib/utils/site-path';
import Image from 'next/image';
import { Button, Flex, Result } from 'antd';
import { useTranslations } from 'next-intl';
import errorIllustration from '@/assets/images/error-illustration.png';

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('common');

  return (
    <Flex
      align="center"
      justify="center"
      style={{
        minHeight: '100vh',
        width: '100%',
        padding: '24px',
        boxSizing: 'border-box',
        background: 'var(--color-bg-page)',
      }}
    >
      <Result
        icon={(
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              width: '100%',
            }}
          >
            <Image
              src={errorIllustration}
              alt={t('errorPage.title')}
              priority
              style={{
                width: 'clamp(120px, 20vw, 140px)',
                height: 'auto',
              }}
            />
          </div>
        )}
        title={t('errorPage.title')}
        subTitle={t('errorPage.description')}
        style={{
          width: '100%',
          maxWidth: 720,
          padding: '32px 24px',
        }}
        extra={[
          <Button type="primary" key="retry" onClick={reset}>
            {t('retry')}
          </Button>,
          <Button type="primary" key="home" href={sitePath('/')}>
            {t('goHome')}
          </Button>,
        ]}
      />
    </Flex>
  );
}
