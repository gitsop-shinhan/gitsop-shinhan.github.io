import { date } from './common.ts';
import { members } from './team.ts';

export const frontendId = 879;
export const frontendExpandedPaths = ['src', 'src/components', 'src/tokens', 'public'];

const readme = `# gitsop-frontend

This repository contains the design system and GUI components across the web services.\\
It manages design tokens, UI components, icons, and guidelines to ensure a consistent user experience.

## 🧩 Collaboration

This repository operates within a Git-based collaboration workflow.

- Code review and approval through Merge Requests
- Automated builds and deployments through CI/CD pipelines
- Task management using issue tracking and boards
- Shared component standards for designers and developers

## 🔐 Access Control

- Role-based access control (Admin / Maintainer / Developer)
- Protected branches (main, dev)
- Approval-based merge policies

## ⚙️ CI/CD

- Automated component builds and tests
- Automated deployment of component previews
- Code quality checks (lint, type check)

## 📌 Notes

- This repository is intended for internal design system management.
- Some features and resources may be restricted by organizational policies.`;

const changes = [
  ['examples', 'e7a2d4c', 'feat: add an interactive modal example', 0, 5],
  ['public', 'b4e12c7', 'chore: optimize image assets', 13, 8],
  ['src', 'c6e13d8', 'feat: initial setup of core UI component structure', 360, 1],
  ['styles', 'af25c19', 'feat: define base gray color tokens', 480, 4],
  ['docs', 'dd34a07', 'docs: add design system guide documentation', 5 * 1440, 7],
  ['figma', 'be150a4', 'feat: update design mockups', 14 * 1440, 2],
  ['README.md', 'a19fe36', 'docs: add project README', 21 * 1440, 6],
] as const;

const hash = (prefix: string) => prefix.repeat(6).slice(0, 40);

export const frontendCommits = changes.map(([, shortId, title, minutes, member], index) => {
  const author = members[member];
  const timestamp = date(0, minutes);
  const parent = changes[index + 1];
  return {
    id: hash(shortId), short_id: shortId, title, message: title, parent_ids: parent ? [hash(parent[1])] : [],
    author_name: author.name, author_initials: author.name.split(' ').map(part => part[0]).join(''),
    committer_name: author.name, author_email: author.userId + '@example.invalid',
    created_at: timestamp, authored_date: timestamp, committed_date: timestamp,
  };
});

export const frontendBranches = ['dev', 'main', 'feature/modal', 'feature/tokens', 'fix/icons']
  .map((name, i) => ({
    name, def: i === 0, protect: i < 2, can_push: true, merged: false,
    commit: frontendCommits[i === 1 ? 0 : i],
  }));

// File order also defines the order of sibling nodes in the Files sidebar.
export const frontendContents: Record<string, string> = {
  'src/components/modal/index.ts': "export { Modal } from '../Modal';\n",
  'src/components/Modal.tsx': `import type { ReactNode } from 'react';
import styles from './Modal.module.css';

type ModalProps = {
  title: string;
  children: ReactNode;
  onClose: () => void;
};

export function Modal({ title, children, onClose }: ModalProps) {
  return (
    <dialog open className={styles.modal} aria-label={title}>
      <h2>{title}</h2>
      {children}
      <button onClick={onClose}>Close</button>
    </dialog>
  );
}
`,
  'src/components/Modal.module.css': `.modal {
  width: min(32rem, 90vw);
  padding: 24px;
  border: none;
  border-radius: 16px;
  background: var(--surface);
  color: var(--text);
}
`,
  'src/foundations/theme.ts': "import { gray } from '../tokens/colorTokens';\n\nexport const light = { surface: gray[50], text: gray[900] };\nexport const dark = { surface: gray[900], text: gray[50] };\n",
  'src/tokens/colorTokens.ts': "export const gray = { 50: '#f6f8fc', 100: '#e4e9f0', 500: '#8c98aa', 900: '#0d121a' };\nexport const primary = '#5f8dff';\n",
  'src/tokens/typographyTokens.ts': "export const fontFamily = 'Pretendard, sans-serif';\nexport const fontSize = { caption: 12, body: 14, heading: 20 };\n",
  'src/tokens/spacingTokens.ts': 'export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };\n',
  'src/tokens/shadowTokens.ts': "export const shadow = { dropdown: '0 6px 8px #00000014', dialog: '0 12px 24px #0000001f' };\n",
  'src/tokens/radiusTokens.ts': 'export const radius = { sm: 4, md: 8, lg: 12, pill: 999 };\n',
  'public/icons/folder.svg': '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M2 5h8l2 2h10v13H2Z" fill="#5f8dff"/></svg>',
  'public/illustrations/empty-state.svg': '<svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg"><rect x="12" y="6" width="96" height="68" rx="12" fill="#e4e9f0"/><circle cx="60" cy="40" r="22" fill="#5f8dff"/></svg>',
  'public/images/README.md': '# Images\n\nStore optimized web assets here. Use SVG for icons and WebP for photographs.',
  'styles/colors.css': `:root {
  --gray-50: #f6f8fc;
  --gray-100: #e4e9f0;
  --gray-500: #8c98aa;
  --gray-900: #0d121a;
  --surface: var(--gray-50);
  --text: var(--gray-900);
}
`,
  'examples/ModalExample.tsx': `import { useState } from 'react';
import { Modal } from '../src/components/Modal';

export function ModalExample() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button onClick={() => setOpen(true)}>Preview modal</button>
      {open && (
        <Modal title="Preview" onClose={() => setOpen(false)}>
          This is a preview of the shared modal component.
        </Modal>
      )}
    </>
  );
}
`,
  'docs/design-system.md': '# Design System Guide\n\n## Components\n\nStart with an existing component and check the usage examples in the examples folder.\n\n## Tokens\n\nUse the shared color, typography, spacing and radius tokens in src/tokens.',
  'figma/components.json': JSON.stringify({ library: 'GitSOP Design System', components: ['Modal', 'Button', 'File tree'] }, null, 2),
  'README.md': readme,
};

const paths = new Set<string>();
for (const file of Object.keys(frontendContents)) {
  const segments = file.split('/');
  segments.forEach((_, i) => paths.add(segments.slice(0, i + 1).join('/')));
}

export const frontendFiles = [...paths].map((path, order) => {
  const isFile = Object.hasOwn(frontendContents, path);
  const change = changes.findIndex(([root]) => path.split('/')[0] === root);
  return {
    id: hash((0x75a1000 + order).toString(16)), path, name: path.split('/').pop(), order,
    type: isFile ? 'blob' : 'tree', mode: isFile ? '100644' : '040000',
    blame: { commitVo: frontendCommits[change] },
  };
});

export function frontendDiff(commitId: string) {
  const file = frontendFiles.find(entry => entry.type === 'blob' && entry.blame.commitVo.id.startsWith(commitId));
  if (!file) return [];
  const lines = frontendContents[file.path].trimEnd().split('\n');
  return [{
    old_path: file.path, new_path: file.path, new_file: true, renamed_file: false, deleted_file: false,
    diff: `@@ -0,0 +1,${lines.length} @@\n${lines.map(line => '+' + line).join('\n')}\n`,
  }];
}
