export const DEFAULT_TEXT_LIMIT = 1000;

const toCharacters = (value: string) => Array.from(value);

export const getTextLength = (value: string) => toCharacters(value).length;

export const isTextOverLimit = (value: string, limit = DEFAULT_TEXT_LIMIT) =>
  getTextLength(value) > limit;

export const getTextCounterLabel = (value: string, limit = DEFAULT_TEXT_LIMIT) =>
  `${getTextLength(value)}/${limit}`;

export const constrainTextLength = (
  previousValue: string,
  nextValue: string,
  limit = DEFAULT_TEXT_LIMIT,
) => {
  const previousCharacters = toCharacters(previousValue);
  const nextCharacters = toCharacters(nextValue);

  if (nextCharacters.length <= limit) {
    return nextValue;
  }

  if (previousCharacters.length > limit) {
    return nextCharacters.length < previousCharacters.length ? nextValue : previousValue;
  }

  return nextCharacters.slice(0, limit).join('');
};

export const MR_DESCRIPTION_LIMIT = 5000;
export const MR_TEXT_LIMIT = DEFAULT_TEXT_LIMIT;
export const getMrTextLength = getTextLength;
export const isMrTextOverLimit = isTextOverLimit;
export const getMrTextCounterLabel = getTextCounterLabel;
export const constrainMrTextLength = constrainTextLength;
