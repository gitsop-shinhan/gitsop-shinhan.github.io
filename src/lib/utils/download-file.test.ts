import assert from 'node:assert/strict';
import test from 'node:test';
import { downloadTextFile } from './download-file.ts';

type AnchorStub = {
  href: string;
  download: string;
  click: () => void;
};

test('downloadTextFile prefixes UTF-8 BOM when requested', async () => {
  let capturedBlob: Blob | undefined;
  let clicked = false;
  let appendedNode: AnchorStub | undefined;
  let removedNode: AnchorStub | undefined;

  const link: AnchorStub = {
    href: '',
    download: '',
    click: () => {
      clicked = true;
    },
  };

  const globalWithDom = globalThis as typeof globalThis & {
    window?: {
      URL: {
        createObjectURL: (blob: Blob) => string;
        revokeObjectURL: (url: string) => void;
      };
    };
    document?: {
      createElement: (tagName: string) => AnchorStub;
      body: {
        appendChild: (node: AnchorStub) => void;
        removeChild: (node: AnchorStub) => void;
      };
    };
  };
  const originalWindow = globalWithDom.window;
  const originalDocument = globalWithDom.document;

  globalWithDom.window = {
    URL: {
      createObjectURL: (blob) => {
        capturedBlob = blob;
        return 'blob:test';
      },
      revokeObjectURL: () => {},
    },
  };
  globalWithDom.document = {
    createElement: (tagName) => {
      assert.equal(tagName, 'a');
      return link;
    },
    body: {
      appendChild: (node) => {
        appendedNode = node;
      },
      removeChild: (node) => {
        removedNode = node;
      },
    },
  };

  try {
    downloadTextFile({
      content: '한글,日本語',
      filename: 'milestones.csv',
      mimeType: 'text/csv;charset=utf-8',
      includeUtf8Bom: true,
    });
  } finally {
    globalWithDom.window = originalWindow;
    globalWithDom.document = originalDocument;
  }

  assert.ok(capturedBlob);
  const capturedBytes = Array.from(new Uint8Array(await capturedBlob.arrayBuffer()));
  assert.deepEqual(capturedBytes.slice(0, 3), [0xef, 0xbb, 0xbf]);
  assert.equal(link.href, 'blob:test');
  assert.equal(link.download, 'milestones.csv');
  assert.equal(appendedNode, link);
  assert.equal(removedNode, link);
  assert.equal(clicked, true);
});

test('downloadTextFile leaves text unchanged by default', async () => {
  let capturedBlob: Blob | undefined;

  const globalWithDom = globalThis as typeof globalThis & {
    window?: {
      URL: {
        createObjectURL: (blob: Blob) => string;
        revokeObjectURL: (url: string) => void;
      };
    };
    document?: {
      createElement: (tagName: string) => AnchorStub;
      body: {
        appendChild: (node: AnchorStub) => void;
        removeChild: (node: AnchorStub) => void;
      };
    };
  };
  const originalWindow = globalWithDom.window;
  const originalDocument = globalWithDom.document;

  globalWithDom.window = {
    URL: {
      createObjectURL: (blob) => {
        capturedBlob = blob;
        return 'blob:test';
      },
      revokeObjectURL: () => {},
    },
  };
  globalWithDom.document = {
    createElement: () => ({
      href: '',
      download: '',
      click: () => {},
    }),
    body: {
      appendChild: () => {},
      removeChild: () => {},
    },
  };

  try {
    downloadTextFile({
      content: 'plain-text',
      filename: 'plain.txt',
    });
  } finally {
    globalWithDom.window = originalWindow;
    globalWithDom.document = originalDocument;
  }

  assert.ok(capturedBlob);
  const capturedBytes = Array.from(new Uint8Array(await capturedBlob.arrayBuffer()));
  assert.notDeepEqual(capturedBytes.slice(0, 3), [0xef, 0xbb, 0xbf]);
  assert.equal(await capturedBlob.text(), 'plain-text');
});
