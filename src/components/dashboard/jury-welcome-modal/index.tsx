'use client';

import { sitePath } from '@/lib/utils/site-path';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import BasicModal from '@/components/layout/basic-modal';
import styles from './index.module.css';

type JuryWelcomeModalProps = {
  open: boolean;
  onStart: () => void;
};

export default function JuryWelcomeModal({ open, onStart }: JuryWelcomeModalProps) {
  const t = useTranslations('dashboard.juryWelcome');

  return (
    <BasicModal
      open={open}
      width={789}
      closable={false}
      onCancel={onStart}
      styles={{
        mask: { background: 'rgba(0, 0, 0, 0.5)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' },
        wrapper: { paddingTop: 'clamp(0px, 100dvh - 480px, 30px)' },
        root: { paddingBottom: 0 },
        container: {
          display: 'flex',
          flexDirection: 'column',
          minHeight: 380,
          borderRadius: 32,
          padding: '60px 24px',
          background: 'rgba(255, 255, 255, 0.75)',
          backdropFilter: 'blur(10px)',
          boxShadow: 'none',
        },
        header: { background: 'transparent', marginBottom: 12 },
        body: { display: 'flex', flex: 1 },
      }}
      title={
        <div className={styles.heading}>
          <Image src={sitePath('/assets/images/gitsop-jury-logo.svg')} width={200} height={44} alt="" unoptimized />
          <h2>{t('title')}</h2>
        </div>
      }
      bodyClassName={styles.content}
    >
      <p>
        {t('intro')}<br />
        {t('scope')}
      </p>
      <BasicModal.ConfirmButton
        onClick={onStart}
        style={{ marginTop: 'auto', width: 104, paddingInline: 0, fontFamily: 'inherit', fontWeight: 400, boxShadow: 'none' }}
      >
        {t('start')}
      </BasicModal.ConfirmButton>
    </BasicModal>
  );
}
