import { date } from './common.ts';

export type DashboardNotice = {
  id: number;
  title: string;
  content: string;
  createdDttm: string;
};

export const notices: DashboardNotice[] = [
  ['What’s new in GitSOP', 'You can now filter tasks directly on each project’s Kanban board.'],
  ['New design system guide', 'See the design system repository for examples of the new components.'],
  ['Scheduled maintenance', 'GitSOP will be offline this Saturday from 2 to 4 AM KST for maintenance.'],
  ['Code review guidelines', 'Check the review checklist before submitting a merge request.'],
].map(([title, content], i) => ({
  id: i + 1, title, content,
  createdDttm: date(i * 3, 35),
}));
