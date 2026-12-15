export type DiffSide = 'old' | 'new';

export type DiffLineRef = {
  side: DiffSide;
  lineNumber: number;
};

export type DiffRefs = {
  baseSha: string;
  startSha: string;
  headSha: string;
};

export type ReviewPosition = {
  positionType: 'text';
  baseSha: string;
  startSha: string;
  headSha: string;
  oldPath: string;
  newPath: string;
  oldLine?: number | null;
  newLine?: number | null;
};

export type ActivityTemplateValues = Record<string, string | number>;

export type ReviewActivityTemplate = {
  summaryText?: string;
  summaryKey?: string;
  summaryValues?: ActivityTemplateValues;
  summaryVariant?: 'base' | 'withRepository';
  detailKey?: string;
  detailValues?: ActivityTemplateValues;
  detailLines?: string[];
  bodyMarkdown?: string;
  projectId?: number;
  branchName?: string;
  requiredApis?: string[];
  resolvedApis?: string[];
  actor?: string;
  object?: string;
  action?: string;
  context?: string;
  hasExplicitComment?: boolean;
};

export type ReviewText = {
  type: string;
  comment: string;
  position?: ReviewPosition;
  activityTemplate?: ReviewActivityTemplate;
};

export type ReviewItem = {
  id: number;
  parentId: number;
  mrInfoSeq: string;
  userId: string;
  userNm: string;
  userProfiles?: string;
  reviewText: ReviewText;
  status?: string;
  createAt?: string;
  updateAt?: string;
};

export type ReviewCreateRequest = {
  mrInfoSeq: string;
  parentId: string;
  userId: string;
  userNm: string;
  reviewText: ReviewText;
};

export type ReviewThread = {
  id: number;
  line?: DiffLineRef;
  position?: ReviewPosition;
  status?: string;
  reviews: ReviewItem[];
};
