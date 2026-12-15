'use client';

import { useMemo, useState } from 'react';
import { Form, Input } from 'antd';
import { useTranslations } from 'next-intl';
import { BasicModal } from '@/components/layout';
import RepositoryRefSelect from '@/components/repository/repository-ref-select';
import type { TagCreateInput } from '@/components/tags/tags-screen/types';
import type { CreateTagResult } from '@/components/tags/tags-screen/actions';
import {
  buildTagCreateTargetSelectData,
  resolveTagCreateInputFromRefOption,
} from './presentation';
import type { TagCreateCommitOption } from './types';
import styles from './tag-create-modal.module.css';

export interface TagCreateModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: TagCreateInput) => Promise<CreateTagResult | void>;
  branchOptions: string[];
  commitOptions: TagCreateCommitOption[];
  messageApi: { success: (msg: string) => void; error: (msg: string) => void };
}

export default function TagCreateModal({
  open,
  onClose,
  onSubmit,
  branchOptions,
  commitOptions,
  messageApi,
}: TagCreateModalProps) {
  const t = useTranslations('repository.tagPage.createModal');
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm<TagCreateInput>();
  const tagNameValue = Form.useWatch('name', form);
  const tagDescriptionValue = Form.useWatch('description', form);
  const targetRefValue = Form.useWatch('targetRef', form);
  const targetTypeValue = (Form.useWatch('targetType', form) as TagCreateInput['targetType'] | undefined) ?? 'branch';

  const handleClose = () => {
    form.resetFields();
    onClose();
  };

  const targetSelectData = useMemo(() => buildTagCreateTargetSelectData({
    branchNames: branchOptions,
    recentCommits: commitOptions,
    ...(targetRefValue
      ? {
        selectedTarget: {
          targetType: targetTypeValue,
          targetRef: targetRefValue,
        },
      }
      : {}),
  }), [branchOptions, commitOptions, targetRefValue, targetTypeValue]);

  const handleTargetSelect = async (option: Parameters<typeof resolveTagCreateInputFromRefOption>[0]) => {
    form.setFieldsValue(resolveTagCreateInputFromRefOption(option));
    await form.validateFields(['targetRef']).catch(() => undefined);
  };

  const handleCreate = async () => {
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
      width={419}
      bodyClassName={styles.body}
      footer={[
        <BasicModal.CancelButton key='cancel' onClick={handleClose}>
          {t('cancelText')}
        </BasicModal.CancelButton>,
        <BasicModal.ConfirmButton
          key='create'
          onClick={handleCreate}
          loading={submitting}
          disabled={!tagNameValue?.trim() || !tagDescriptionValue?.trim() || !targetRefValue?.trim()}
        >
          {t('createText')}
        </BasicModal.ConfirmButton>,
      ]}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          targetType: 'branch',
          targetRef: '',
        }}
      >
        <Form.Item
          label={t('fieldName')}
          name="name"
          rules={[
            { required: true, message: t('validationNameRequired') },
            {
              validator: async (_, value: string | undefined) => {
                if (!value) return;
                const normalizedValue = value;
                if (/\s/.test(normalizedValue)) {
                  throw new Error(t('validationNameNoWhitespace'));
                }
              },
            },
            { max: 60, message: t('validationNameMax') },
          ]}
        >
          <Input placeholder={t('placeholderName')} />
        </Form.Item>

        <Form.Item
          label={t('fieldDescription')}
          name="description"
          rules={[
            { required: true, message: t('validationDescriptionRequired') },
            { whitespace: true, message: t('validationDescriptionWhitespace') },
            { max: 200, message: t('validationDescriptionMax') },
          ]}
        >
          <Input.TextArea placeholder={t('placeholderDescription')} autoSize={{ minRows: 2, maxRows: 4 }} />
        </Form.Item>

        <Form.Item name="targetType" hidden>
          <Input />
        </Form.Item>

        <Form.Item name="targetRef" hidden rules={[{ required: true, message: t('validationTargetRequired') }]}>
          <Input />
        </Form.Item>

        <Form.Item noStyle shouldUpdate>
          {({ getFieldError }) => (
            <Form.Item
              label={t('fieldTarget')}
              required
              validateStatus={getFieldError('targetRef').length > 0 ? 'error' : undefined}
              help={getFieldError('targetRef')[0]}
            >
              <RepositoryRefSelect
                data={targetSelectData}
                actions={{ onSelectRef: handleTargetSelect }}
                placeholder={t('placeholderTarget')}
              />
            </Form.Item>
          )}
        </Form.Item>
      </Form>
    </BasicModal>
  );
}
