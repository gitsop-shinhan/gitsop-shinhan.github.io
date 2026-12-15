import type { RawRecord } from '@/lib/normalizers/primitive';

type SecurityPipelineCellStateInput = {
  isPipelineLoading?: boolean;
  pipelineDetail?: RawRecord;
};

export const getSecurityPipelineCellMode = (
  input: SecurityPipelineCellStateInput,
): 'loading' | 'detail' | 'empty' => {
  if (input.isPipelineLoading) {
    return 'loading';
  }

  if (input.pipelineDetail) {
    return 'detail';
  }

  return 'empty';
};

export const getDefaultSecurityPipelineImageTag = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}${month}${day}`;
};

export const isValidSecurityPipelineImageTag = (value: string) => /^\d{8}$/.test(value.trim());
