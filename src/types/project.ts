export type FavoriteType = 'repo' | 'root' | 'sub';

export interface NormalizedProject {
  id: number;
  name: string;
  parentGroupNm: string;
  groupNm: string;
  description?: string;
  createdAt: string;
  lastActivityAt: string;
  starCount: number;
  favoriteType?: FavoriteType;
}

export interface BrowsableGroup {
  id: number;
  name: string;
  createdAt: string;
  type: 'group';
}

export type BrowsableItem =
  | BrowsableGroup
  | (NormalizedProject & { type: 'project' });
