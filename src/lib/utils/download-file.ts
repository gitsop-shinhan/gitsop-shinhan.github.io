type DownloadBlobOptions = {
  blob: Blob;
  filename: string;
};

type DownloadTextFileOptions = {
  content: string;
  filename: string;
  mimeType?: string;
  includeUtf8Bom?: boolean;
};

export function downloadBlob({ blob, filename }: DownloadBlobOptions) {
  if (typeof window === 'undefined') {
    return;
  }

  const downloadUrl = window.URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = downloadUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(downloadUrl);
}

export function downloadTextFile({
  content,
  filename,
  mimeType = 'text/plain;charset=utf-8',
  includeUtf8Bom = false,
}: DownloadTextFileOptions) {
  downloadBlob({
    blob: new Blob([includeUtf8Bom ? `\uFEFF${content}` : content], { type: mimeType }),
    filename,
  });
}
