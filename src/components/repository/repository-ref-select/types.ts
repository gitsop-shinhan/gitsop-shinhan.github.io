import type { RepositoryRefType } from '@/lib/utils/repository-ref';

export interface RepositoryRefOption {
  type: RepositoryRefType;
  name: string;
  sha?: string;
  label?: string;
  searchText?: string;
}

export interface RepositoryRefSelectData {
  selectedName: string;
  selectedType: RepositoryRefType;
  branchOptions: RepositoryRefOption[];
  tagOptions: RepositoryRefOption[];
  commitOptions?: RepositoryRefOption[];
  disabled?: boolean;
}
