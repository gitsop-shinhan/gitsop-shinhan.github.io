import { buildRepositoryBasePath } from './repository-path.ts';

export const buildRepositorySecurityTabPath = (input: {
  organizationCode: string;
  routeInfo: {
    mainCode: string;
    subCode?: string | null;
    repoCode: string;
  };
  scanType?: string;
  branchName?: string;
  deployCode?: string;
}) => {
  const basePath = buildRepositoryBasePath({
    organizationCode: input.organizationCode,
    mainCode: input.routeInfo.mainCode,
    subCode: input.routeInfo.subCode,
    repoCode: input.routeInfo.repoCode,
  });

  const query = new URLSearchParams();
  query.set('scanType', input.scanType?.trim() || 'sast');

  const branchName = input.branchName?.trim();
  if (branchName) {
    query.set('branch', branchName);
  }

  const deployCode = input.deployCode?.trim();
  if (deployCode) {
    query.set('deployCode', deployCode);
  }

  return `${basePath}/securities?${query.toString()}`;
};

export const buildSecurityExecutionPath = (input: {
  organizationCode: string;
  routeInfo: {
    mainCode: string;
    subCode?: string | null;
    repoCode: string;
  };
  secId: string;
  scanType: string;
  branchName?: string;
}) => {
  const basePath = buildRepositoryBasePath({
    organizationCode: input.organizationCode,
    mainCode: input.routeInfo.mainCode,
    subCode: input.routeInfo.subCode,
    repoCode: input.routeInfo.repoCode,
  });

  const query = new URLSearchParams();
  query.set('scanType', input.scanType);

  const branchName = input.branchName?.trim();
  if (branchName) {
    query.set('branch', branchName);
  }

  return `${basePath}/securities/${encodeURIComponent(input.secId)}?${query.toString()}`;
};

export const buildSecurityPipelineDetailPath = (input: {
  organizationCode: string;
  routeInfo: {
    mainCode: string;
    subCode?: string | null;
    repoCode: string;
  };
  secId: string;
  buildId: string;
  branchName?: string;
  systemEnv?: string;
}) => {
  const basePath = buildRepositoryBasePath({
    organizationCode: input.organizationCode,
    mainCode: input.routeInfo.mainCode,
    subCode: input.routeInfo.subCode,
    repoCode: input.routeInfo.repoCode,
  });

  const query = new URLSearchParams();
  const branchName = input.branchName?.trim();
  const systemEnv = input.systemEnv?.trim();

  if (branchName) {
    query.set('branch', branchName);
  }

  if (systemEnv) {
    query.set('systemEnv', systemEnv);
  }

  const queryString = query.toString();

  return `${basePath}/securities/${encodeURIComponent(input.secId)}/pipelines/${encodeURIComponent(input.buildId)}${queryString ? `?${queryString}` : ''}`;
};
