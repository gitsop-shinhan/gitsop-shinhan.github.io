export interface TreeFile {
  order?: number;
  id?: string;
  name?: string;
  type?: string;
  path?: string;
  mode?: string;
  modeNm?: string;
  blame?: {
    commitVo?: {
      id?: string;
      short_id?: string;
      title?: string;
      message?: string;
      author_name?: string;
      author_email?: string;
      committed_date?: string;
    };
  } | null;
}
