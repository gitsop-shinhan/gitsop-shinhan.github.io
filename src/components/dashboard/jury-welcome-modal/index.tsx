'use client';

import { sitePath } from '@/lib/utils/site-path';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import BasicModal from '@/components/layout/basic-modal';
import styles from './index.module.css';

type JuryWelcomeModalProps = {
  open: boolean;
  onStart: () => void;
};

function GuideExample() {
  const t = useTranslations('dashboard.juryWelcome');

  return (
    <svg className={styles.example} viewBox="0 0 346 79" aria-hidden="true" fill="#fff">
      <path
        className={styles.cursor}
        d="M2 13.5V32l4.2-4.2 3.2 6.8 3.2-1.5-3.2-6.7H16Z"
        fill="#000"
        stroke="#fff"
        strokeWidth="1.2"
      />
      <rect x="26" width="294" height="79" rx="13" fill="#32353C" />
      <path d="M26 38V13A13 13 0 0 1 39 0H307A13 13 0 0 1 320 13V38Z" fill="#50535B" />
      <path d="M26 37.5H320" stroke="#fff" strokeOpacity=".15" />
      <image href={sitePath('/assets/images/tooltip-symbol.svg')} x="39" y="15" width="12.5" height="10.5" />
      <text x="56" y="24" fontSize="11.6" fontWeight="600">{t('exampleTitle')}</text>
      <text x="39" y="62" fontSize="12.8">
        {t.rich('exampleBody', { strong: text => <tspan fontWeight="700">{text}</tspan> })}
      </text>
    </svg>
  );
}

export default function JuryWelcomeModal({ open, onStart }: JuryWelcomeModalProps) {
  const t = useTranslations('dashboard.juryWelcome');
  const [showGuide, setShowGuide] = useState(false);

  return (
    <BasicModal
      open={open}
      width={789}
      closable={false}
      onCancel={onStart}
      styles={{
        mask: { background: 'rgba(0, 0, 0, 0.5)', backdropFilter: 'none' },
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
          {!showGuide && (
            <Image src={sitePath('/assets/images/gitsop-jury-logo.svg')} width={200} height={44} alt="" unoptimized />
          )}
          <h2 aria-live="polite">{showGuide ? t('guideTitle') : t('title')}</h2>
        </div>
      }
      bodyClassName={styles.content}
    >
      <p>
        {showGuide ? t('guideIntro') : t('intro')}<br />
        {showGuide ? t('guideScope') : t('scope')}
      </p>
      {showGuide && <GuideExample />}
      <BasicModal.ConfirmButton
        onClick={showGuide ? onStart : () => setShowGuide(true)}
        style={{ marginTop: 'auto', width: 104, paddingInline: 0, fontFamily: 'inherit', fontWeight: 400, boxShadow: 'none' }}
      >
        {showGuide ? t('start') : t('next')}
      </BasicModal.ConfirmButton>
    </BasicModal>
  );
}
