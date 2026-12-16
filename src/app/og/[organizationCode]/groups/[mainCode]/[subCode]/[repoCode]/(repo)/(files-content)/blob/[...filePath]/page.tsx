'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import {
  Alert,
  Button,
  Card,
  Empty,
  Result,
  Spin,
  Flex,
} from 'antd';
import Image from 'next/image';
import { useQuery } from '@tanstack/react-query';
import {
  getApiClient,
  getGitProjectsProjectIdRepositoryBlobsHashRaw,
} from '@/services/apis';
import { useTranslations } from 'next-intl';
import { useRepoParams } from '@/hooks/useRepoParams';
import {
  buildRepositoryBlobHref,
  resolveRepositoryBlobRoute,
} from '@/lib/utils/repository-file-route';
import { resolveRepositoryRefState } from '@/lib/utils/repository-ref';
import MarkdownViewer from '@/components/common/markdown-viewer';
import CodeViewer from '@/components/common/code-viewer';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import RepositoryFileUnsupportedState from '@/components/repository/repository-file-unsupported-state';
import type { TreeFile } from '@/types/repository';
import {
  fetchRepositoryTreeEntries,
  getRepositoryTreeQueryKey,
  REPOSITORY_TREE_STALE_TIME,
} from '@/services/repository-tree-api';
import {
  formatGitlabCiInvalidMessage,
  type GitlabCiValidationViewState,
  validateGitlabCiYamlFile,
} from '@/services/repository-gitlabci-validation-api';
import { resolveRepositoryFileDisplay } from '@/lib/repository-file-display';
import { isGitlabCiConfigFileName } from '@/lib/utils/repository-gitlab-ci';
import styles from './page.module.css';

export default function FileDetailPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const { projectId, basePath } = useRepoParams();
  const rawFilePathSegments = (params.filePath as string[] | undefined) || [];
  const searchParamString = searchParams.toString();
  const tRepo = useTranslations('repository');

  const blobRoute = resolveRepositoryBlobRoute({
    searchBranch: searchParams.get('branch'),
    rawFilePathSegments,
  });
  const refState = resolveRepositoryRefState({
    searchBranch: blobRoute.branchName,
    searchTag: searchParams.get('tag'),
    searchSha: searchParams.get('sha'),
  });

  const branch = refState.branchName;
  const currentSha = refState.sha;
  const filePathSegments = blobRoute.filePathSegments;
  const fileName = filePathSegments[filePathSegments.length - 1] || '';
  const dirPath = filePathSegments.slice(0, -1).join('/');
  const fullFilePath = blobRoute.filePath;
  const fileDisplay = resolveRepositoryFileDisplay(fileName);
  const isMarkdown = fileDisplay.kind === 'markdown';
  const isImage = fileDisplay.kind === 'image';
  const isUnsupported = fileDisplay.kind === 'unsupported';
  const isGitlabCiConfigFile = isGitlabCiConfigFileName(fileName);

  useEffect(() => {
    if (!blobRoute.isLegacyBranchPath || !fullFilePath) {
      return;
    }

    const canonicalHref = buildRepositoryBlobHref({
      basePath,
      branchName: branch,
      filePath: fullFilePath,
      queryString: searchParamString,
    });

    router.replace(canonicalHref);
  }, [basePath, blobRoute.isLegacyBranchPath, branch, fullFilePath, router, searchParamString]);

  // tree API로 해당 파일의 hash 조회 (텍스트 파일용)
  const { data: treeFiles = [], isLoading: isTreeLoading } = useQuery({
    queryKey: getRepositoryTreeQueryKey(projectId, branch, dirPath, currentSha),
    queryFn: () =>
      fetchRepositoryTreeEntries({
        projectId,
        branchName: branch,
        sha: currentSha,
        path: dirPath,
      }),
    enabled: projectId > 0
      && filePathSegments.length > 0
      && fileDisplay.isPreviewableText,
    staleTime: REPOSITORY_TREE_STALE_TIME,
    refetchOnWindowFocus: false,
  });

  const treeFile = treeFiles.find(
    (f: TreeFile) => f.name === fileName && f.type === 'blob',
  );
  const hash = treeFile?.id || '';

  // hash로 파일 내용 조회 (텍스트 파일용)
  const { data: blobData, isLoading: isBlobLoading, isError: isBlobError } = useQuery({
    queryKey: ['repositoryBlob', projectId, hash],
    queryFn: () =>
      getGitProjectsProjectIdRepositoryBlobsHashRaw(getApiClient(), {
        pathParams: { projectId, hash },
      }),
    enabled: projectId > 0
      && hash.length > 0
      && fileDisplay.isPreviewableText,
  });

  const { data: imageBlob, isLoading: isImageLoading, isError: isImageError } = useQuery({
    queryKey: ['repositoryImageBlob', projectId, branch, currentSha ?? '', fullFilePath],
    queryFn: async () => {
      const client = getApiClient();
      const encodedPath = encodeURIComponent(encodeURIComponent(fullFilePath));
      const isSvg = /\.svg$/i.test(fileName);
      const response = await client.request<Blob>({
        method: 'GET',
        url: `/git/projects/${projectId}/repository/files/${encodedPath}/raw`,
        params: {
          ...(branch ? { branchName: branch } : {}),
          ...(currentSha ? { sha: currentSha } : {}),
        },
        responseType: 'blob',
      });
      return isSvg
        ? new Blob([response.data], { type: 'image/svg+xml' })
        : response.data;
    },
    enabled: isImage && projectId > 0 && filePathSegments.length > 0,
  });

  // Keep the temporary URL scoped to the mounted preview, even for cached results.
  const [preview, setPreview] = useState<{ blob: Blob; url: string } | null>(null);
  useEffect(() => {
    if (!imageBlob) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(imageBlob);
    setPreview({ blob: imageBlob, url });
    return () => URL.revokeObjectURL(url);
  }, [imageBlob]);
  const blobUrl = preview?.blob === imageBlob ? preview?.url : undefined;

  const rawFile = blobData?.result?.file;
  const fileContentStr = typeof rawFile === 'string'
    ? rawFile
    : rawFile != null
      ? JSON.stringify(rawFile, null, 2)
      : '';
  const shouldValidateGitlabCi = projectId > 0
    && fileDisplay.isPreviewableText
    && isGitlabCiConfigFile
    && branch.trim().length > 0
    && fileContentStr.trim().length > 0;

  const {
    data: gitlabCiValidationData,
    isFetching: isGitlabCiValidationFetching,
    isError: isGitlabCiValidationApiError,
  } = useQuery({
    queryKey: [
      'repositoryGitlabCiValidation',
      projectId,
      branch,
      currentSha ?? '',
      fullFilePath,
      hash,
    ],
    queryFn: () => validateGitlabCiYamlFile({
      projectId,
      branchName: branch,
      content: fileContentStr,
    }),
    enabled: shouldValidateGitlabCi,
    staleTime: 0,
    refetchOnWindowFocus: false,
  });

  const gitlabCiValidationViewState = useMemo<GitlabCiValidationViewState>(() => {
    if (!shouldValidateGitlabCi) {
      return {
        status: 'idle',
        errors: [],
        warnings: [],
      };
    }

    if (isGitlabCiValidationFetching && !gitlabCiValidationData) {
      return {
        status: 'loading',
        errors: [],
        warnings: [],
      };
    }

    if (isGitlabCiValidationApiError) {
      return {
        status: 'apiError',
        detailMessage: tRepo('gitlabCiValidation.apiError'),
        errors: [],
        warnings: [],
      };
    }

    return gitlabCiValidationData ?? {
      status: 'apiError',
      detailMessage: tRepo('gitlabCiValidation.apiError'),
      errors: [],
      warnings: [],
    };
  }, [
    gitlabCiValidationData,
    isGitlabCiValidationApiError,
    isGitlabCiValidationFetching,
    shouldValidateGitlabCi,
    tRepo,
  ]);

  const gitlabCiAlertType = useMemo<'info' | 'success' | 'error' | 'warning'>(() => {
    if (gitlabCiValidationViewState.status === 'valid') {
      return 'success';
    }

    if (gitlabCiValidationViewState.status === 'invalid') {
      return 'error';
    }

    if (gitlabCiValidationViewState.status === 'apiError') {
      return 'warning';
    }

    return 'info';
  }, [gitlabCiValidationViewState.status]);

  const gitlabCiAlertMessage = useMemo(() => {
    if (gitlabCiValidationViewState.status === 'loading') {
      return tRepo('gitlabCiValidation.loading');
    }

    if (gitlabCiValidationViewState.status === 'valid') {
      return tRepo('gitlabCiValidation.valid');
    }

    if (gitlabCiValidationViewState.status === 'invalid') {
      const hasValidationDetails = gitlabCiValidationViewState.errors.length > 0
        || gitlabCiValidationViewState.warnings.length > 0;
      if (hasValidationDetails) {
        return formatGitlabCiInvalidMessage();
      }

      return gitlabCiValidationViewState.detailMessage?.trim()
        || formatGitlabCiInvalidMessage();
    }

    if (gitlabCiValidationViewState.status === 'apiError') {
      return gitlabCiValidationViewState.detailMessage?.trim()
        || tRepo('gitlabCiValidation.apiError');
    }

    return '';
  }, [gitlabCiValidationViewState, tRepo]);

  const gitlabCiAlertDescription = useMemo(() => {
    if (gitlabCiValidationViewState.status !== 'invalid') {
      return undefined;
    }

    const { errors, warnings } = gitlabCiValidationViewState;
    if (errors.length === 0 && warnings.length === 0) {
      return undefined;
    }

    return (
      <div className={styles.validationDetailSection}>
        {errors.length > 0 ? (
          <div className={styles.validationDetailBlock}>
            <div className={styles.validationDetailLabel}>{tRepo('gitlabCiValidation.errors')}</div>
            <ul className={styles.validationDetailList}>
              {errors.map((errorMessage, index) => (
                <li key={`error-${index}-${errorMessage}`} className={styles.validationDetailItem}>
                  {errorMessage}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {warnings.length > 0 ? (
          <div className={styles.validationDetailBlock}>
            <div className={styles.validationDetailLabel}>{tRepo('gitlabCiValidation.warnings')}</div>
            <ul className={styles.validationDetailList}>
              {warnings.map((warningMessage, index) => (
                <li key={`warning-${index}-${warningMessage}`} className={styles.validationDetailItem}>
                  {warningMessage}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    );
  }, [gitlabCiValidationViewState, tRepo]);

  const isLoading = isImage
    ? isImageLoading
    : (fileDisplay.isPreviewableText
      ? (isTreeLoading || isBlobLoading)
      : false);
  const isError = isImage
    ? isImageError
    : isBlobError;

  if (isLoading) {
    return (
      <Flex justify="center" align="center" style={{ padding: '60px 0' }}>
        <Spin size="large" />
      </Flex>
    );
  }

  if (isError || (!isLoading && fileDisplay.isPreviewableText && !fileContentStr && projectId > 0)) {
    return (
      <Result
        status="404"
        title={tRepo('fileNotFound')}
        subTitle={tRepo('fileNotFoundDesc')}
        extra={
          <Button type="primary" onClick={() => router.push(basePath)}>
            {tRepo('goToRepository')}
          </Button>
        }
      />
    );
  }

  return (
    <>
      {gitlabCiValidationViewState.status !== 'idle' ? (
        <Alert
          showIcon
          type={gitlabCiAlertType}
          title={gitlabCiAlertMessage}
          description={gitlabCiAlertDescription}
          className={styles.validationAlert}
        />
      ) : null}
      <Card
        size="small"
        className={styles.filePanel}
        style={{ borderRadius: 'var(--border-radius)' }}
        styles={{ body: { padding: 0 } }}
      >
        <div className={styles.fileHeader}>
          <span className={styles.fileHeaderName}>{fileName}</span>
        </div>
        {isImage ? (
          blobUrl ? (
            <Flex justify="center" style={{ padding: 16 }}>
              <div style={{ position: 'relative', width: '100%', maxWidth: 1200, height: 'min(800px, 70vh)' }}>
                <Image src={blobUrl} alt={fileName} fill unoptimized style={{ objectFit: 'contain' }} />
              </div>
            </Flex>
          ) : (
            <Empty image={(<RepositoryEmptyStateImage />)} description={tRepo('noContent')} />
          )
        ) : isUnsupported ? (
          <RepositoryFileUnsupportedState
            description={tRepo('downloadNotSupported')}
          />
        ) : !fileContentStr ? (
          <Empty image={(<RepositoryEmptyStateImage />)} description={tRepo('noContent')} />
        ) : isMarkdown ? (
          <div className={styles.markdownBody}>
            <MarkdownViewer
              content={fileContentStr}
              linkContext={{
                basePath,
                currentFilePath: fullFilePath,
                currentBranch: branch,
                currentTag: refState.tagName ?? undefined,
                currentSha: currentSha ?? undefined,
              }}
              imageContext={{ projectId }}
            />
          </div>
        ) : (
          <div className={styles.codeBody}>
            <CodeViewer content={fileContentStr} filename={fileName} />
          </div>
        )}
      </Card>
    </>
  );
}
