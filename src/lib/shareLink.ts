export interface ShareState {
  rawText: string;
  pickedConcepts: string[];
}

// btoa/atob only handle Latin1; escape/unescape round-trips arbitrary UTF-8
// text through it safely. Works identically in the browser and in Node.
function encodeBase64(text: string): string {
  return btoa(unescape(encodeURIComponent(text)));
}

function decodeBase64(encoded: string): string {
  return decodeURIComponent(escape(atob(encoded)));
}

export function encodeShareState(state: ShareState): string {
  return encodeBase64(JSON.stringify(state));
}

export function decodeShareState(encoded: string): ShareState | null {
  try {
    const parsed: unknown = JSON.parse(decodeBase64(encoded));
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "rawText" in parsed &&
      "pickedConcepts" in parsed &&
      typeof (parsed as ShareState).rawText === "string" &&
      Array.isArray((parsed as ShareState).pickedConcepts) &&
      (parsed as ShareState).pickedConcepts.every((c) => typeof c === "string")
    ) {
      return parsed as ShareState;
    }
    return null;
  } catch {
    return null;
  }
}

export function buildShareUrl(origin: string, pathname: string, state: ShareState): string {
  return `${origin}${pathname}#s=${encodeShareState(state)}`;
}

const SHARE_HASH_PATTERN = /^#s=(.+)$/;

export function parseShareHash(hash: string): ShareState | null {
  const match = SHARE_HASH_PATTERN.exec(hash);
  if (!match) return null;
  return decodeShareState(match[1]);
}
