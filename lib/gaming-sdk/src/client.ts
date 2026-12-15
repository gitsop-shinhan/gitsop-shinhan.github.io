// Endpoint builders only need a local request handler. No transport or credentials.
export interface LocalClient {
  request(input: {
    method: string;
    url: string;
    params?: object;
    headers?: unknown;
    data?: unknown;
  }): Promise<{ data: unknown }>;
}
