export type SecurityCommentModalMode = 'readonly' | 'create';
export type SecurityCommentEditableMode = Extract<SecurityCommentModalMode, 'create'>;

export type SecurityCommentModalAuthor = {
  userId?: string;
  userName: string;
  userProfile?: string;
};

export type SecurityCommentModalState = {
  mode: SecurityCommentModalMode;
  comment: string;
  author?: SecurityCommentModalAuthor;
};

export type ResolveSecurityCommentModalStateInput = {
  approveCheck?: boolean | null;
  comment?: string | null;
  commentAuthorUserId?: string | null;
  commentAuthorName?: string | null;
  commentAuthorProfile?: string | null;
};

const normalizeText = (value?: string | null) => value?.trim() || '';

export const resolveSecurityCommentModalState = ({
  approveCheck,
  comment,
  commentAuthorUserId,
  commentAuthorName,
  commentAuthorProfile,
}: ResolveSecurityCommentModalStateInput): SecurityCommentModalState => {
  const normalizedComment = normalizeText(comment);

  if (approveCheck === false) {
    return {
      mode: 'create',
      comment: normalizedComment,
    };
  }

  const authorUserId = normalizeText(commentAuthorUserId);
  const authorUserName = normalizeText(commentAuthorName) || authorUserId || '-';
  const authorUserProfile = normalizeText(commentAuthorProfile);

  return {
    mode: 'readonly',
    comment: normalizedComment,
    author: {
      ...(authorUserId ? { userId: authorUserId } : {}),
      userName: authorUserName,
      ...(authorUserProfile ? { userProfile: authorUserProfile } : {}),
    },
  };
};
