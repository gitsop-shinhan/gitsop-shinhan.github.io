'use client';

import { Button } from 'antd';
import styles from '../login-screen.module.css';

type LoginAuthButtonProps = {
  children: React.ReactNode;
  htmlType: 'button' | 'submit';
  disabled?: boolean;
  onClick?: () => void;
};

export default function LoginAuthButton({
  children,
  htmlType,
  disabled = false,
  onClick,
}: LoginAuthButtonProps) {
  return (
    <Button
      type="primary"
      size="large"
      shape="round"
      htmlType={htmlType}
      disabled={disabled}
      className={styles.authButton}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}
