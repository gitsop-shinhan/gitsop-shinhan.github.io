export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (!text) {
      console.warn('[copyToClipboard] 빈 텍스트가 전달되었습니다.');
      return false;
    }
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
      console.warn('[copyToClipboard] Clipboard API를 사용할 수 없습니다.', {
        navigator: typeof navigator,
        clipboard: typeof navigator?.clipboard,
      });
      return false;
    }
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('[copyToClipboard] 복사 실패:', err);
    return false;
  }
}
