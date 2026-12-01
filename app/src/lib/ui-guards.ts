const COMMAND_MISSING_RE =
  /^(?:command\s+(?:reveal_in_folder\s+)?not\s+found|unknown\s+command\b|reveal_in_folder\s+not\s+found)/i;

export function shouldFallbackRevealInFolder(error: unknown): boolean {
  if (error !== null && typeof error === "object" && "kind" in error && typeof (error as { kind?: unknown }).kind === "string") {
    return false;
  }
  const msg =
    typeof error === "string"
      ? error
      : error instanceof Error
        ? error.message
        : error !== null &&
            typeof error === "object" &&
            "message" in error &&
            typeof (error as { message?: unknown }).message === "string"
          ? (error as { message: string }).message
          : String(error ?? "");
  return COMMAND_MISSING_RE.test(msg.trim());
}

export async function revealInFolderWith(
  path: string,
  invokeReveal: (path: string) => Promise<void>,
  fallbackReveal: (path: string) => Promise<void>
): Promise<void> {
  try {
    await invokeReveal(path);
  } catch (err) {
    if (shouldFallbackRevealInFolder(err)) {
      await fallbackReveal(path);
      return;
    }
    throw err;
  }
}

export function createMonotonicSeq() {
  let current = 0;
  return {
    next(): number {
      current += 1;
      return current;
    },
    isCurrent(seq: number): boolean {
      return seq === current;
    },
    invalidate(): void {
      current += 1;
    },
  };
}

function toAsciiLowerCase(s: string): string {
  return s.replace(/[A-Z]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) + 32));
}

export function isDuplicateCopyVariant(filePath: string): boolean {
  const trimmed = filePath.replace(/[\\/]+$/, "");
  const rawName = (trimmed || filePath).split(/[\\/]/).pop() ?? filePath;
  const fileName = toAsciiLowerCase(rawName);
  if (
    fileName.includes(" - copy") ||
    fileName.includes("_copy") ||
    fileName.startsWith("copy of ")
  ) {
    return true;
  }
  const lastDot = fileName.lastIndexOf(".");
  const stem = lastDot > 0 ? fileName.slice(0, lastDot) : fileName;
  if (stem.endsWith(" copy")) {
    return true;
  }
  return /\([0-9]+\)/.test(fileName);
}

const utf8Encoder = new TextEncoder();

function compareUtf8Bytes(a: Uint8Array, b: Uint8Array): number {
  const minLen = Math.min(a.length, b.length);
  for (let i = 0; i < minLen; i++) {
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  return a.length - b.length;
}

export function sortDuplicatePathsOriginalFirst(files: string[]): string[] {
  return [...files].sort((a, b) => {
    const aCopy = isDuplicateCopyVariant(a) ? 1 : 0;
    const bCopy = isDuplicateCopyVariant(b) ? 1 : 0;
    if (aCopy !== bCopy) return aCopy - bCopy;
    const aBytes = utf8Encoder.encode(a);
    const bBytes = utf8Encoder.encode(b);
    if (aBytes.length !== bBytes.length) return aBytes.length - bBytes.length;
    const alBytes = utf8Encoder.encode(toAsciiLowerCase(a));
    const blBytes = utf8Encoder.encode(toAsciiLowerCase(b));
    const lowerCmp = compareUtf8Bytes(alBytes, blBytes);
    if (lowerCmp !== 0) return lowerCmp;
    return compareUtf8Bytes(aBytes, bBytes);
  });
}

export function sortDuplicateGroupsOriginalFirst<T extends { kind: string; files: string[] }>(
  groups: T[]
): T[] {
  return groups.map((g) =>
    g.kind === "similar_photo"
      ? g
      : { ...g, files: sortDuplicatePathsOriginalFirst(g.files) }
  );
}

export function shouldHandleSpaceFolderDrop(
  sourceTab: "pc" | "cloud",
  loading: boolean,
  cleaning: boolean,
  busyFileAction = false
): boolean {
  return sourceTab === "pc" && !loading && !cleaning && !busyFileAction;
}

export function canStartLargeFileAction(
  loading: boolean,
  cleaning: boolean,
  trashingFile: string | null,
  movingFile: string | null,
  pickingFolder = false
): boolean {
  return !loading && !cleaning && trashingFile === null && movingFile === null && !pickingFolder;
}
