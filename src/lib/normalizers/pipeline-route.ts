import { toPositiveNumber, toText } from './primitive';

const JENKINS_PIPELINE_ROUTE_PREFIX = 'jenkins';
const ROUTE_SEPARATOR = '::';

export type JenkinsPipelineRouteLocator = {
  pipelineName: string;
  buildId: string;
};

export const encodeJenkinsPipelineRouteId = (
  pipelineName: string,
  buildId: string | number,
): string => {
  const normalizedPipelineName = pipelineName.trim();
  const normalizedBuildId = String(buildId ?? '').trim();
  if (!normalizedPipelineName || !normalizedBuildId) {
    return '';
  }

  return [
    JENKINS_PIPELINE_ROUTE_PREFIX,
    encodeURIComponent(normalizedPipelineName),
    encodeURIComponent(normalizedBuildId),
  ].join(ROUTE_SEPARATOR);
};

export const parseJenkinsPipelineRouteId = (
  value?: string,
): JenkinsPipelineRouteLocator | undefined => {
  const text = toText(value);
  if (!text) {
    return undefined;
  }

  const parts = text.split(ROUTE_SEPARATOR);
  if (parts.length !== 3 || parts[0] !== JENKINS_PIPELINE_ROUTE_PREFIX) {
    return undefined;
  }

  try {
    const pipelineName = decodeURIComponent(parts[1]).trim();
    const buildId = decodeURIComponent(parts[2]).trim();
    if (!pipelineName || !buildId) {
      return undefined;
    }
    return {
      pipelineName,
      buildId,
    };
  } catch {
    return undefined;
  }
};

export const isJenkinsPipelineRouteId = (value?: string) => {
  return Boolean(parseJenkinsPipelineRouteId(value));
};

export const toPipelineDisplayIid = (value: string): string => {
  const jenkinsLocator = parseJenkinsPipelineRouteId(value);
  if (jenkinsLocator?.buildId) {
    return jenkinsLocator.buildId;
  }
  return value;
};

export const toJenkinsBuildIdNumber = (value?: string) => {
  const locator = parseJenkinsPipelineRouteId(value);
  return toPositiveNumber(locator?.buildId);
};
