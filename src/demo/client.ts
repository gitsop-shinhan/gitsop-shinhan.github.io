import { demoResponse } from './fixtures.ts';
import type { Query } from './common.ts';

type LocalRequest = {
  method: string;
  url: string;
  params?: object;
  data?: unknown;
  headers?: unknown;
  responseType?: string;
};

const client = {
  async request<T = unknown>({ method, url, params, data: body, responseType }: LocalRequest) {
    const query: Query = {};
    for (const [key, value] of Object.entries(params ?? {})) {
      if (value != null) query[key] = String(value);
    }
    const result = demoResponse(method.toLowerCase(), url.split('?')[0], query, body);
    const data = responseType === 'blob' && typeof result === 'string' ? new Blob([result]) : result;
    return { data: data as T, headers: {} as Record<string, string> };
  },
};

export const getApiClient = () => client;
