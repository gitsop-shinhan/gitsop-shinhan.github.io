import type { FavoriteType, NormalizedProject } from '../../../../../types/project';

type GroupFavoriteBrowseLevel =
  | { level: 'root' }
  | { level: 'rootGroup'; rootGroupName: string }
  | { level: 'subGroup'; rootGroupName: string };

type FavoriteGroupInput = {
  id: number;
  name: string;
  createdAt: string;
};

export const buildGroupFavoriteProjectFromBrowseLevel = (input: {
  browseLevel: GroupFavoriteBrowseLevel;
  group: FavoriteGroupInput;
}): NormalizedProject & { favoriteType: FavoriteType } => {
  const isSubGroupFavorite = input.browseLevel.level !== 'root';
  const rootGroupName = input.browseLevel.level === 'root'
    ? ''
    : input.browseLevel.rootGroupName;

  return {
    id: input.group.id,
    name: input.group.name,
    parentGroupNm: rootGroupName,
    groupNm: isSubGroupFavorite ? input.group.name : '',
    createdAt: input.group.createdAt,
    lastActivityAt: '',
    starCount: 0,
    favoriteType: isSubGroupFavorite ? 'sub' : 'root',
  };
};
