import { sitePath } from '@/lib/utils/site-path';
import Image from 'next/image';
import { Button, Flex, Result } from 'antd';
import { useTranslations } from 'next-intl';
import notFoundIllustration from '@/assets/images/not-found-illustration.png';

export default function NotFound() {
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
              src={notFoundIllustration}
              alt={t('notFound.title')}
              priority
              style={{
                width: 'clamp(120px, 20vw, 144px)',
                height: 'auto',
              }}
            />
          </div>
        )}
        title={t('notFound.title')}
        subTitle={t('notFound.description')}
        style={{
          width: '100%',
          maxWidth: 720,
          padding: '32px 24px',
        }}
        extra={
          <Button type="primary" href={sitePath('/')}>
            {t('goHome')}
          </Button>
        }
      />
    </Flex>
  );
}
