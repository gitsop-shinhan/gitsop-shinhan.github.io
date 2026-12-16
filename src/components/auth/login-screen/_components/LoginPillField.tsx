'use client';

import type { ChangeEvent, HTMLAttributes, KeyboardEvent, ReactNode } from 'react';
import { EyeOutlined } from '@ant-design/icons';
import { Form, Input } from 'antd';
import Image from 'next/image';
import { sitePath } from '@/lib/utils/site-path';
import { joinClassNames } from '../_lib/joinClassNames';
import styles from '../login-screen.module.css';

type LoginPillFieldProps = {
  name?: string;
  placeholder: string;
  requiredMessage?: string;
  disabled?: boolean;
  password?: boolean;
  value?: string;
  onChange?: (value: string) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
  maxLength?: number;
  suffix?: ReactNode;
  autoComplete?: string;
  inputMode?: HTMLAttributes<HTMLInputElement>['inputMode'];
  normalizeValue?: (value: string) => string;
  wrapperClassName?: string;
  inputClassName?: string;
};

function buildPasswordIcon(visible: boolean) {
  return visible ? <EyeOutlined className={styles.passwordVisibilityIcon} /> : (
    <Image src={sitePath('/assets/images/login/eye-invisible.svg')} alt="" width={16} height={16} />
  );
}

export default function LoginPillField({
  name,
  placeholder,
  requiredMessage,
  disabled = false,
  password = false,
  value,
  onChange,
  onKeyDown,
  maxLength,
  suffix,
  autoComplete,
  inputMode,
  normalizeValue,
  wrapperClassName,
  inputClassName,
}: LoginPillFieldProps) {
  const sharedProps = {
    size: 'large' as const,
    'aria-label': placeholder,
    placeholder,
    disabled,
    value,
    maxLength,
    autoComplete,
    className: joinClassNames(styles.pillInput, inputClassName),
    classNames: {
      input: styles.pillInputElement,
      suffix: styles.pillInputSuffix,
    },
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      const nextValue = normalizeValue ? normalizeValue(event.target.value) : event.target.value;

      onChange?.(nextValue);
    },
    onKeyDown,
  };

  const inputNode = password ? (
    <Input.Password
      {...sharedProps}
      iconRender={buildPasswordIcon}
    />
  ) : (
    <Input
      {...sharedProps}
      suffix={suffix}
      inputMode={inputMode}
    />
  );

  if (!name) {
    return <div className={joinClassNames(styles.pillField, wrapperClassName)}>{inputNode}</div>;
  }

  return (
    <Form.Item
      name={name}
      rules={requiredMessage ? [{ required: true, message: requiredMessage }] : undefined}
      getValueFromEvent={(event: ChangeEvent<HTMLInputElement>) => {
        const nextValue = normalizeValue ? normalizeValue(event.target.value) : event.target.value;

        return nextValue;
      }}
      className={joinClassNames(styles.formItem, wrapperClassName)}
    >
      {inputNode}
    </Form.Item>
  );
}
