import type { MemberPickerFieldProps } from '@/components/common/member-picker-field';

type MemberPickerFieldScenario = MemberPickerFieldProps;

const noop = async () => {};

const baseOptions = [
  {
    value: 'SGO1034172',
    label: '김신한',
    secondaryLabel: '플랫폼개발부',
  },
  {
    value: 'SGO1034173',
    label: '신보라',
    secondaryLabel: '디지털개발부',
  },
  {
    value: 'SGO1034174',
    label: '김도현',
    secondaryLabel: '인프라운영부',
  },
];

export const memberPickerFieldScenarios: {
  happyPath: MemberPickerFieldScenario;
  emptyResult: MemberPickerFieldScenario;
  error: MemberPickerFieldScenario;
  slowNetwork: MemberPickerFieldScenario;
} = {
  happyPath: {
    value: ['SGO1034172', 'SGO1034173'],
    options: baseOptions,
    placeholder: '프로젝트 멤버를 검색해 주세요',
    removeButtonLabel: '삭제',
    notFoundContent: '검색 결과가 없습니다.',
    appearance: 'card',
    onSearch: noop,
  },
  emptyResult: {
    value: [],
    options: [],
    placeholder: '프로젝트 멤버를 검색해 주세요',
    removeButtonLabel: '삭제',
    notFoundContent: '검색 결과가 없습니다.',
    emptyContent: '선택된 멤버가 없습니다.',
    appearance: 'list',
    onSearch: noop,
  },
  error: {
    value: ['UNKNOWN-001'],
    options: [
      {
        value: 'UNKNOWN-001',
        label: '알 수 없는 사용자',
        secondaryLabel: '멤버 정보를 불러오지 못했습니다.',
      },
    ],
    placeholder: '프로젝트 멤버를 검색해 주세요',
    removeButtonLabel: '삭제',
    notFoundContent: '멤버 검색에 실패했습니다.',
    emptyContent: '멤버 정보를 표시할 수 없습니다.',
    appearance: 'list',
    onSearch: noop,
  },
  slowNetwork: {
    value: ['SGO1034174'],
    options: baseOptions,
    placeholder: '프로젝트 멤버를 검색해 주세요',
    removeButtonLabel: '삭제',
    notFoundContent: '검색 결과가 없습니다.',
    loading: true,
    appearance: 'card',
    onSearch: noop,
  },
};
