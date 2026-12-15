export const JURY_ID = 'if_jury';

// Local demo only. The login form never sends or persists either field.
const passwordDigest = '699498c2de021d2fc7b8dfb4b99551b682a1358bc486a4c6f17f8c18de0b4226';

export async function matchesJuryAccount(id: string, password: string) {
  if (id !== JURY_ID || !password) return false;
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const hex = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  return hex === passwordDigest;
}
