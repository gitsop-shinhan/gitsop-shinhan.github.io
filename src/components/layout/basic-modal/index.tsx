'use client';

import { CloseOutlined } from '@ant-design/icons';
import { Button, Modal } from 'antd';
import type { ButtonProps, ModalProps } from 'antd';
import { useTranslations } from 'next-intl';
import styles from './index.module.css';

const joinClassNames = (...names: Array<string | undefined | false>) => names.filter(Boolean).join(' ');

export interface BasicModalProps {
  open: boolean;
  title: React.ReactNode;
  children: React.ReactNode;
  onCancel: NonNullable<ModalProps['onCancel']>;
  footer?: React.ReactNode;
  width?: number;
  closable?: boolean;
  maskClosable?: boolean;
  destroyOnHidden?: boolean;
  zIndex?: number;
  className?: string;
  bodyClassName?: string;
  styles?: ModalProps['styles'];
}

const BasicModal = Object.assign(function BasicModal({
  open,
  title,
  children,
  onCancel,
  footer,
  width = 520,
  closable = true,
  maskClosable = false,
  destroyOnHidden = false,
  zIndex,
  className,
  bodyClassName,
  styles: modalStyles,
}: BasicModalProps) {
  const tCommon = useTranslations('common');
  const titleContent = typeof title === 'string'
    ? <h2 className={styles.title}>{title}</h2>
    : title;

  const titleNode = closable
    ? (
      <div className={styles.header}>
        <div className={styles.headerTitle}>{titleContent}</div>
        <button
          type='button'
          aria-label={tCommon('close')}
          className={styles.closeButton}
          onClick={onCancel}
        >
          <CloseOutlined className={styles.closeIcon} />
        </button>
      </div>
    )
    : titleContent;

  return (
    <Modal
      open={open}
      title={titleNode}
      onCancel={onCancel}
      footer={footer ?? null}
      width={width}
      centered
      transitionName="ant-fade"
      closable={false}
      mask={{ closable: maskClosable }}
      destroyOnHidden={destroyOnHidden}
      zIndex={zIndex}
      className={joinClassNames(styles.root, className)}
      styles={modalStyles ?? {
        container: {
          padding: 0,
          minHeight: 138,
          overflow: 'hidden',
          background: 'var(--ant-color-bg-card, #fff)',
          borderRadius: 'var(--ant-border-radius-lg, 12px)',
          boxSizing: 'border-box',
          boxShadow: 'var(--ant-box-shadow-secondary)',
        },
        header: {
          padding: '24px 24px 16px',
          marginBottom: 0,
          background: 'var(--ant-color-bg-card, #fff)',
          borderBottom: '1px solid var(--ant-color-border-secondary)',
        },
        body: {
          padding: '24px 24px 24px',
          background: 'var(--ant-color-bg-card, #fff)',
        },
        footer: footer
          ? {
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 8,
            padding: '12px 24px 20px',
            marginTop: 0,
          }
          : {
            display: 'none',
          },
      }}
    >
      <div className={joinClassNames(styles.body, bodyClassName)}>
        {children}
      </div>
    </Modal>
  );
}, {
  CancelButton({
    children,
    className,
    type,
    ...props
  }: ButtonProps) {
    return (
      <Button
        {...props}
        type={type ?? 'default'}
        className={joinClassNames(styles.actionButton, styles.cancelButton, className)}
      >
        {children}
      </Button>
    );
  },
  ConfirmButton({
    children,
    className,
    type,
    ...props
  }: ButtonProps) {
    return (
      <Button
        {...props}
        type={type ?? 'primary'}
        className={joinClassNames(styles.actionButton, styles.confirmButton, className)}
      >
        {children}
      </Button>
    );
  },
});

export default BasicModal;
