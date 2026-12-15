'use client';

import { useState } from 'react';
import { BranchesOutlined } from '@/components/common/icons';
import { Form, Input, Select } from 'antd';
import type { Rule } from 'antd/es/form';
import { useTranslations } from 'next-intl';
import { BasicModal } from '@/components/layout';
import type { BranchCreateInput } from '@/components/branches/branches-screen/types';
import styles from './branch-create-modal.module.css';

const branchNamePattern = /^[A-Za-z0-9._\/-]+$/;

export interface BranchCreateModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: BranchCreateInput) => Promise<void>;
  sourceBranchOptions: string[];
  messageApi: { success: (msg: string) => void; error: (msg: string) => void };
}

export default function BranchCreateModal({
  open,
  onClose,
  onSubmit,
  sourceBranchOptions,
  messageApi,
}: BranchCreateModalProps) {
  const t = useTranslations('repository.branchPage.createModal');
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm<BranchCreateInput>();
  const branchName = Form.useWatch('name', form);

  const createBranchNameRules: Rule[] = [
    { required: true, message: t('validationNameRequired') },
    {
      pattern: branchNamePattern,
      message: t('validationNamePattern'),
    },
  ];

  const normalizedName = branchName?.trim() ?? '';
  const isDisabled = normalizedName.length === 0 || !branchNamePattern.test(normalizedName);

  const handleClose = () => {
    form.resetFields();
    onClose();
  };

  const handleOk = async () => {
    const values = await form.validateFields();
    setSubmitting(true);

    try {
      await onSubmit(values);
      messageApi.success(t('createSuccess', { name: values.name }));
      handleClose();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : t('createFailed');
      messageApi.error(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <BasicModal
      title={t('title')}
      open={open}
      onCancel={handleClose}
      footer={[
        <BasicModal.CancelButton key='cancel' onClick={handleClose}>
          {t('cancelText')}
        </BasicModal.CancelButton>,
        <BasicModal.ConfirmButton
          key='ok'
          loading={submitting}
          disabled={isDisabled}
          onClick={() => { void handleOk(); }}
        >
          {t('okText')}
        </BasicModal.ConfirmButton>,
      ]}
    >
      <p className={styles.description}>{t('description')}</p>

      <Form<BranchCreateInput>
        layout="vertical"
        form={form}
        initialValues={{ ref: sourceBranchOptions[0] }}
      >
        <Form.Item<BranchCreateInput>
          label={t('fieldBranchName')}
          name="name"
          required
          rules={createBranchNameRules}
        >
          <Input placeholder={t('placeholderBranchName')} maxLength={100} />
        </Form.Item>

        <Form.Item<BranchCreateInput>
          label={t('fieldSource')}
          name="ref"
          required
          rules={[{ required: true, message: t('validationSourceRequired') }]}
        >
          <Select
            options={sourceBranchOptions.map((option) => ({
              value: option,
              label: option,
            }))}
            suffixIcon={<BranchesOutlined />}
            showSearch
            optionFilterProp="label"
          />
        </Form.Item>
      </Form>
    </BasicModal>
  );
}
