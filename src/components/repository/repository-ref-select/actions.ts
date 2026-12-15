import type { RepositoryRefOption } from './types';

export interface RepositoryRefSelectActions {
  onSelectRef: (option: RepositoryRefOption) => Promise<void> | void;
}
