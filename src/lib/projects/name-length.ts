export const PMS_NAME_MAX_LENGTH = 255;
export const PMS_BOARD_NAME_MAX_LENGTH = 20;

export const getCharacterLength = (value?: string | null) => {
  return Array.from(value ?? '').length;
};

export const isNameOverMaxLength = (value: string | undefined, maxLength: number) => {
  return getCharacterLength(value) > maxLength;
};
