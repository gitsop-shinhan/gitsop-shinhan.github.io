export const resolveSecurityExecutionDeployCode = (bankCode: unknown) => {
  if (typeof bankCode === 'string') {
    return bankCode.trim() || '-';
  }

  if (typeof bankCode === 'number') {
    return String(bankCode);
  }

  return '-';
};
