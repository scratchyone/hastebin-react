// The editor's text, kept in this tab while Rachel signs in or duplicates a
// paste, so nothing typed is lost on the way.
const KEY = 'hastebin-draft';

export function saveDraft(text) {
  try {
    sessionStorage.setItem(KEY, text);
  } catch {}
}

export function takeDraft() {
  try {
    const text = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    return text;
  } catch {
    return null;
  }
}

export function clearDraft() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {}
}
