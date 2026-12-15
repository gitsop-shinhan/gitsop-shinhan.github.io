import type { TagCreateInput } from './types';

export type CreateTagResult = {
  createdAt?: string;
  committedDate?: string;
  targetSha?: string;
};

export type TagsScreenActions = {
  onSelectTag: (tagName: string) => void;
  onCreateTag: (input: TagCreateInput) => Promise<CreateTagResult | void>;
  onDeleteTag: (tagName: string) => Promise<void>;
};

export const createTagsScreenActions = (
  overrides: Partial<TagsScreenActions> = {}
): TagsScreenActions => ({
  onSelectTag: () => {},
  onCreateTag: async () => {},
  onDeleteTag: async () => {},
  ...overrides,
});
