import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  revealInFolderWith,
  shouldFallbackRevealInFolder,
  createMonotonicSeq,
  isDuplicateCopyVariant,
  sortDuplicatePathsOriginalFirst,
  sortDuplicateGroupsOriginalFirst,
  shouldHandleSpaceFolderDrop,
  canStartLargeFileAction,
} from "../src/lib/ui-guards.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_ROOT = path.resolve(__dirname, "..");

test("Tier-5: revealInFolderWith does NOT fall back to revealItemInDir on security/validation rejections", async () => {
  for (const errMsg of [
    "Refusing to reveal a symlink or reparse point.",
    "Expected an absolute path.",
    "Path does not exist: C:\\missing",
  ]) {
    let fallbackCalled = false;
    await assert.rejects(
      revealInFolderWith(
        "C:\\Users\\Ben\\symlink_target",
        async () => {
          throw new Error(errMsg);
        },
        async () => {
          fallbackCalled = true;
        }
      ),
      (err) => err instanceof Error && err.message === errMsg
    );
    assert.equal(fallbackCalled, false, `revealItemInDir must NOT run when reveal_in_folder rejects with: ${errMsg}`);
    assert.equal(shouldFallbackRevealInFolder(errMsg), false);
  }
});

test("Tier-5: revealInFolderWith only falls back when reveal_in_folder command is missing", async () => {
  let fallbackPath = "";
  await revealInFolderWith(
    "C:\\Users\\Ben\\Downloads",
    async () => {
      throw new Error("Command reveal_in_folder not found");
    },
    async (p) => {
      fallbackPath = p;
    }
  );
  assert.equal(fallbackPath, "C:\\Users\\Ben\\Downloads");
});

test("Tier-5 Round 2: shouldFallbackRevealInFolder rejects path substrings & AppError objects while handling { message }", () => {
  assert.equal(
    shouldFallbackRevealInFolder("Not found: Path does not exist: C:\\Users\\Ben\\unknown command\\file.txt"),
    false
  );
  assert.equal(
    shouldFallbackRevealInFolder("Path does not exist: C:\\Users\\Ben\\command not found\\file.txt"),
    false
  );
  assert.equal(
    shouldFallbackRevealInFolder({
      kind: "not_found",
      message: "Path does not exist: C:\\Users\\Ben\\unknown command\\file.txt",
    }),
    false
  );
  assert.equal(
    shouldFallbackRevealInFolder({
      kind: "other",
      message: "Command reveal_in_folder not found",
    }),
    false
  );
  assert.equal(shouldFallbackRevealInFolder("Command reveal_in_folder not found"), true);
  assert.equal(shouldFallbackRevealInFolder({ message: "Command reveal_in_folder not found" }), true);
  assert.equal(shouldFallbackRevealInFolder("unknown command: reveal_in_folder"), true);
});

test("Tier-5 Round 2: sortDuplicatePathsOriginalFirst matches Rust ASCII tie-breaker ('-' before '_')", () => {
  assert.deepEqual(sortDuplicatePathsOriginalFirst(["C:\\dl\\a_1.txt", "C:\\dl\\a-1.txt"]), [
    "C:\\dl\\a-1.txt",
    "C:\\dl\\a_1.txt",
  ]);
});

test("Tier-5: createMonotonicSeq guards out-of-order refreshVault responses", async () => {
  const guard = createMonotonicSeq();
  let entries = [];
  let unlocked = false;

  async function simulatedRefresh(seq, delayMs, nextEntries, nextUnlocked) {
    await new Promise((r) => setTimeout(r, delayMs));
    if (!guard.isCurrent(seq)) return;
    entries = nextEntries;
    unlocked = nextUnlocked;
  }

  const seqWrong = guard.next();
  const seqValid = guard.next();
  // Newer valid request resolves first (10ms); stale wrong-password request resolves later (60ms)
  await Promise.all([
    simulatedRefresh(seqWrong, 60, [{ vault_path: "a.swvault", original_name: "" }], false),
    simulatedRefresh(seqValid, 10, [{ vault_path: "a.swvault", original_name: "tax.pdf" }], true),
  ]);

  assert.equal(unlocked, true, "Stale out-of-order response must not clobber unlocked state");
  assert.equal(entries[0].original_name, "tax.pdf");
});

test("Tier-5: sortDuplicatePathsOriginalFirst & sortDuplicateGroupsOriginalFirst place originals before Copy variants", () => {
  const sorted = sortDuplicatePathsOriginalFirst([
    "C:\\Downloads\\invoice - Copy.pdf",
    "C:\\Downloads\\invoice (1).pdf",
    "C:\\Downloads\\invoice Copy.pdf",
    "C:\\Downloads\\invoice.pdf",
  ]);
  assert.equal(sorted[0], "C:\\Downloads\\invoice.pdf");

  const groups = sortDuplicateGroupsOriginalFirst([
    {
      hash: "abc",
      size: 1024,
      kind: "exact",
      files: ["C:\\Downloads\\doc - Copy.txt", "C:\\Downloads\\doc.txt"],
    },
  ]);
  assert.equal(groups[0].files[0], "C:\\Downloads\\doc.txt");
});

test("Tier-5: Duplicates drop scope and large-file Trash busy-lock guards", () => {
  assert.equal(shouldHandleSpaceFolderDrop("cloud", false, false, false), false);
  assert.equal(shouldHandleSpaceFolderDrop("pc", true, false, false), false);
  assert.equal(shouldHandleSpaceFolderDrop("pc", false, true, false), false);
  assert.equal(shouldHandleSpaceFolderDrop("pc", false, false, true), false);
  assert.equal(shouldHandleSpaceFolderDrop("pc", false, false, false), true);

  assert.equal(canStartLargeFileAction(false, false, null, null), true);
  assert.equal(canStartLargeFileAction(true, false, null, null), false);
  assert.equal(canStartLargeFileAction(false, true, null, null), false);
  assert.equal(canStartLargeFileAction(false, false, "C:\\big.iso", null), false);
  assert.equal(canStartLargeFileAction(false, false, null, "C:\\big.iso"), false);
});

test("Tier-5: api.ts, CloudProtection.svelte, and Duplicates.svelte wire ui-guards helpers", () => {
  const apiSrc = fs.readFileSync(path.join(APP_ROOT, "src/lib/api.ts"), "utf8");
  assert.ok(apiSrc.includes("revealInFolderWith"), "api.ts must use revealInFolderWith");
  assert.equal(apiSrc.includes("revealItemInDir(path).catch(() => {})"), false, "api.ts must not silently swallow errors");

  const cloudSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/CloudProtection.svelte"), "utf8");
  assert.ok(cloudSrc.includes("createMonotonicSeq"), "CloudProtection.svelte must guard vault ops with createMonotonicSeq");
  assert.equal(cloudSrc.includes("vaultSwitchSeq"), false, "CloudProtection.svelte must not keep an unsynchronized vaultSwitchSeq");
  assert.ok(cloudSrc.includes("vaultGuard.invalidate()"), "lockVault must invalidate vaultGuard across switch/refresh");

  const dupSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/Duplicates.svelte"), "utf8");
  assert.ok(dupSrc.includes("sortDuplicateGroupsOriginalFirst"), "Duplicates.svelte must sort groups after cleanSelected too");
  assert.ok(dupSrc.includes("shouldHandleSpaceFolderDrop"), "Duplicates.svelte must guard onDropFolder against cloud tab");
  assert.ok(dupSrc.includes("canStartLargeFileAction"), "Duplicates.svelte must enforce large-file Trash busy lock");
  assert.equal(
    /disabled=\{loading \|\| cleaning\}(?!\s*\|\|)/.test(dupSrc),
    false,
    "Duplicates.svelte scan-bar controls must also disable on trashingFile !== null || movingFile !== null"
  );
  assert.ok(
    /function pickQuickFolder\([^)]*\)\s*\{\s*if \(!canStartLargeFileAction\(loading, cleaning, trashingFile, movingFile(?:, pickingFolder)?\)\) return;/.test(dupSrc),
    "pickQuickFolder must check canStartLargeFileAction before mutating selectedDir"
  );
  assert.ok(
    /onDrillScan=\{\(p\)\s*=>\s*\{\s*if \(!canStartLargeFileAction\(loading, cleaning, trashingFile, movingFile(?:, pickingFolder)?\)\) return;/.test(dupSrc),
    "DiskSpaceMap onDrillScan must check canStartLargeFileAction before mutating selectedDir"
  );
});

test("Tier-5 Round 2: unified createMonotonicSeq prevents slow switchVaultDir from clobbering lockVault or refreshVault", async () => {
  const vaultGuard = createMonotonicSeq();
  let vaultDir = "C:\\VaultA";
  let entries = [{ vault_path: "a.swvault", original_name: "tax.pdf" }];
  let unlocked = true;
  let error = "";

  async function simulatedSwitch(nextDir, delayMs, nextEntries, shouldThrow = false) {
    const seq = vaultGuard.next();
    await new Promise((r) => setTimeout(r, delayMs));
    if (shouldThrow) {
      if (!vaultGuard.isCurrent(seq)) return;
      error = "boom";
      return;
    }
    if (!vaultGuard.isCurrent(seq)) return;
    error = "";
    vaultDir = nextDir;
    entries = nextEntries;
    unlocked = false;
  }

  async function simulatedRefresh(delayMs, nextEntries, nextUnlocked) {
    const seq = vaultGuard.next();
    await new Promise((r) => setTimeout(r, delayMs));
    if (!vaultGuard.isCurrent(seq)) return;
    entries = nextEntries;
    unlocked = nextUnlocked;
  }

  function simulatedLock() {
    vaultGuard.invalidate();
    entries = [];
    unlocked = false;
  }

  // Case 1: Slow switchVaultDir resolves after lockVault
  const slowSwitchAfterLock = simulatedSwitch("C:\\VaultB", 40, [{ vault_path: "b.swvault", original_name: "" }]);
  simulatedLock();
  await slowSwitchAfterLock;
  assert.equal(vaultDir, "C:\\VaultA", "Slow switchVaultDir after lockVault must not overwrite vaultDir");
  assert.equal(entries.length, 0, "Slow switchVaultDir after lockVault must not overwrite locked entries");
  assert.equal(unlocked, false);

  // Case 2: Slow switchVaultDir rejects after refreshVault(true)
  const slowSwitchBeforeRefresh = simulatedSwitch("C:\\VaultC", 40, [], true);
  await simulatedRefresh(5, [{ vault_path: "a.swvault", original_name: "passport.pdf" }], true);
  await slowSwitchBeforeRefresh;
  assert.equal(unlocked, true, "Slow switchVaultDir error after refreshVault must not clobber unlocked state");
  assert.equal(entries[0].original_name, "passport.pdf");
  assert.equal(error, "", "Slow switchVaultDir error after refreshVault must not overwrite error");
});

test("Tier-5 Round 3: sortDuplicatePathsOriginalFirst matches Rust UTF-8 byte length & byte order on non-ASCII/astral paths", () => {
  // 18 UTF-8 bytes ('resume1.txt') < 19 UTF-8 bytes ('résumé.txt') even though UTF-16 length is 18 vs 17
  assert.deepEqual(sortDuplicatePathsOriginalFirst(["C:\\dl\\résumé.txt", "C:\\dl\\resume1.txt"]), [
    "C:\\dl\\resume1.txt",
    "C:\\dl\\résumé.txt",
  ]);
  // Equal 15 UTF-8 bytes: 'e' (0x65) < 'é' (0xC3)
  assert.deepEqual(sortDuplicatePathsOriginalFirst(["C:\\dl\\café.pdf", "C:\\dl\\cafe1.pdf"]), [
    "C:\\dl\\cafe1.pdf",
    "C:\\dl\\café.pdf",
  ]);
  // Astral U+1F600 (4 UTF-8 bytes, UTF-16 lead 0xD83D) vs U+FF01 (3 UTF-8 bytes, UTF-16 0xFF01): Rust sorts 3-byte UTF-8 first;
  // for equal byte length ("😀a" vs "\uFF01bc" -> both 5 bytes), UTF-8 byte order puts U+FF01 (0xEF) before U+1F600 (0xF0)
  assert.deepEqual(sortDuplicatePathsOriginalFirst(["C:\\dl\\😀a.txt", "C:\\dl\\\uFF01bc.txt"]), [
    "C:\\dl\\\uFF01bc.txt",
    "C:\\dl\\😀a.txt",
  ]);
});

test("Tier-5 Round 3: async api.pickFolder busy-lock & snapshot guards in Duplicates.svelte and CloudProtection.svelte", () => {
  assert.equal(canStartLargeFileAction(false, false, null, null, true), false);

  const dupSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/Duplicates.svelte"), "utf8");
  assert.ok(dupSrc.includes("let pickingFolder = $state(false);"), "Duplicates.svelte must track pickingFolder");
  assert.ok(
    dupSrc.includes("trashingFile !== null || movingFile !== null || pickingFolder"),
    "Duplicates.svelte scan-bar controls must disable while pickingFolder is true"
  );
  assert.ok(
    /async function browseScanFolder\(\)[\s\S]*?canStartLargeFileAction\(loading, cleaning, trashingFile, movingFile, pickingFolder\)[\s\S]*?pickingFolder = true[\s\S]*?await api\.pickFolder[\s\S]*?finally\s*\{\s*pickingFolder = false;\s*\}[\s\S]*?canStartLargeFileAction\(loading, cleaning, trashingFile, movingFile, pickingFolder\)/.test(
      dupSrc
    ),
    "browseScanFolder must check canStartLargeFileAction before and after await api.pickFolder"
  );
  assert.ok(
    /async function moveLargeFileToFolder\(filePath: string\)[\s\S]*?canStartLargeFileAction\(loading, cleaning, trashingFile, movingFile, pickingFolder\)[\s\S]*?const scanRoot = selectedDir\.trim\(\);[\s\S]*?pickingFolder = true[\s\S]*?await api\.pickFolder[\s\S]*?finally\s*\{\s*pickingFolder = false;\s*\}[\s\S]*?canStartLargeFileAction\(loading, cleaning, trashingFile, movingFile, pickingFolder\)[\s\S]*?selectedDir\.trim\(\) !== scanRoot[\s\S]*?api\.moveLargeFile\(scanRoot, filePath, destDir\)/.test(
      dupSrc
    ),
    "moveLargeFileToFolder must snapshot scanRoot and re-check guards after await api.pickFolder"
  );

  const cloudSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/CloudProtection.svelte"), "utf8");
  assert.ok(cloudSrc.includes("let pickingFolder = $state(false);"), "CloudProtection.svelte must track pickingFolder");
  assert.ok(
    /onclick=\{lockVault\}\s+disabled=\{vaultBusy \|\| pickingFolder\}/.test(cloudSrc),
    "Lock Vault button must disable while vaultBusy || pickingFolder"
  );
  assert.ok(
    /id="vault-pw"[\s\S]*?disabled=\{vaultBusy \|\| pickingFolder\}/.test(cloudSrc),
    "Vault password input must disable while vaultBusy || pickingFolder"
  );
  assert.ok(
    /onclick=\{pickVaultDir\}\s+disabled=\{vaultBusy \|\| pickingFolder\}/.test(cloudSrc),
    "Folder... button must disable while vaultBusy || pickingFolder"
  );
  assert.ok(
    /onclick=\{\(\) => restore\(e\)\}\s+disabled=\{vaultBusy \|\| pickingFolder\}/.test(cloudSrc),
    "Unlock (restore) button must disable while vaultBusy || pickingFolder"
  );
  assert.ok(
    /async function restore\(entry: VaultEntry\)[\s\S]*?const unlockPassword = password;[\s\S]*?const currentVaultDir = vaultDir;[\s\S]*?const seq = vaultGuard\.next\(\);[\s\S]*?pickingFolder = true;[\s\S]*?await api\.pickFolder[\s\S]*?finally\s*\{\s*pickingFolder = false;\s*\}[\s\S]*?!vaultGuard\.isCurrent\(seq\) \|\| !unlockPassword \|\| vaultDir !== currentVaultDir[\s\S]*?cloudApi\.vaultDecrypt\(\[entry\.vault_path\], unlockPassword/.test(
      cloudSrc
    ),
    "restore must snapshot vaultGuard seq, unlockPassword, and currentVaultDir across await api.pickFolder"
  );
});

test("Tier-5 Round 4: isDuplicateCopyVariant & sortDuplicatePathsOriginalFirst match Rust Path::file_stem() parity across 600+ cases", () => {
  assert.equal(isDuplicateCopyVariant("C:\\dl\\b.tar.gz Copy"), false);
  assert.equal(isDuplicateCopyVariant("C:\\dl\\v1.0 copy"), false);
  assert.equal(isDuplicateCopyVariant("C:\\dl\\foo copy."), true);
  assert.equal(isDuplicateCopyVariant("C:\\dl\\.hidden copy"), true);
  assert.equal(isDuplicateCopyVariant("C:\\dl\\foo.bar copy.txt"), true);
  assert.deepEqual(
    sortDuplicatePathsOriginalFirst(["C:\\dl\\b.tar.gz Copy", "C:\\dl\\verylongoriginalfilename.txt"]),
    ["C:\\dl\\b.tar.gz Copy", "C:\\dl\\verylongoriginalfilename.txt"]
  );

  // Exact JS port of Rust app/src-tauri/src/duplicates.rs:839-884
  const toAsciiLower = (s) => s.replace(/[A-Z]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 32));
  const rustIsCopyVariant = (filePath) => {
    const trimmed = filePath.replace(/[\\/]+$/, "");
    const rawName = (trimmed || filePath).split(/[\\/]/).pop() ?? filePath;
    const fileName = toAsciiLower(rawName);
    if (fileName.includes(" - copy") || fileName.includes("_copy") || fileName.startsWith("copy of ")) {
      return true;
    }
    const lastDot = fileName.lastIndexOf(".");
    const stem = lastDot > 0 ? fileName.slice(0, lastDot) : fileName;
    if (stem.endsWith(" copy")) return true;
    return /\([0-9]+\)/.test(fileName);
  };
  const enc = new TextEncoder();
  const cmpBytes = (a, b) => {
    const n = Math.min(a.length, b.length);
    for (let i = 0; i < n; i++) if (a[i] !== b[i]) return a[i] - b[i];
    return a.length - b.length;
  };
  const rustSort = (files) =>
    [...files].sort((a, b) => {
      const ac = rustIsCopyVariant(a) ? 1 : 0;
      const bc = rustIsCopyVariant(b) ? 1 : 0;
      if (ac !== bc) return ac - bc;
      const ab = enc.encode(a);
      const bb = enc.encode(b);
      if (ab.length !== bb.length) return ab.length - bb.length;
      const al = cmpBytes(enc.encode(toAsciiLower(a)), enc.encode(toAsciiLower(b)));
      if (al !== 0) return al;
      return cmpBytes(ab, bb);
    });

  // Deterministic PRNG (Mulberry32) for 600 multi-dot, trailing-dot, hidden, ASCII, and UTF-8 test cases
  let seed = 0x5eed2026;
  const rand = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const tokens = [
    "a", "A", "b", "1", "é", "É", "日", "！", ".", ".tar.gz", ".txt", " Copy", " copy", " - Copy",
    "_copy", "Copy of ", "(1)", "(12)", "-", "_", "v1.0", ".hidden",
  ];
  for (let i = 0; i < 600; i++) {
    const count = 2 + Math.floor(rand() * 5);
    const group = [];
    for (let j = 0; j < count; j++) {
      const parts = 1 + Math.floor(rand() * 4);
      let name = "";
      for (let k = 0; k < parts; k++) name += tokens[Math.floor(rand() * tokens.length)];
      if (!name) name = "file.txt";
      const p = `C:\\dl\\${name}`;
      assert.equal(isDuplicateCopyVariant(p), rustIsCopyVariant(p), `Variant parity mismatch on ${JSON.stringify(p)}`);
      group.push(p);
    }
    assert.deepEqual(sortDuplicatePathsOriginalFirst(group), rustSort(group), `Sort parity mismatch at iteration ${i}`);
  }
});

test("Tier-5 Round 4: CloudProtection addFile, CloudClean pickFolder, and Shredder picker source-invariants & async addFile/encrypt race", async () => {
  const cloudProtSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/CloudProtection.svelte"), "utf8");
  assert.ok(
    /async function addFile\(\)\s*\{\s*if \(vaultBusy \|\| pickingFolder\) return;[\s\S]*?const seq = vaultGuard\.next\(\);[\s\S]*?pickingFolder = true;[\s\S]*?await api\.pickFile[\s\S]*?finally\s*\{\s*pickingFolder = false;\s*\}[\s\S]*?if \(!vaultGuard\.isCurrent\(seq\) \|\| vaultBusy\) return;[\s\S]*?pendingFiles = \[\.\.\.pendingFiles/.test(
      cloudProtSrc
    ),
    "CloudProtection.svelte addFile must guard vaultBusy || pickingFolder, acquire vaultGuard seq, lock pickingFolder in try/finally, and re-check post-await"
  );
  assert.ok(
    /onclick=\{addFile\}\s+disabled=\{vaultBusy \|\| pickingFolder\}/.test(cloudProtSrc),
    "+ Add File button must disable while vaultBusy || pickingFolder"
  );
  assert.ok(
    /onclick=\{encrypt\}\s+disabled=\{vaultBusy \|\| pickingFolder \|\| !pendingFiles\.length\}/.test(cloudProtSrc),
    "Lock Files button must disable while vaultBusy || pickingFolder"
  );

  const cloudCleanSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/CloudClean.svelte"), "utf8");
  assert.ok(cloudCleanSrc.includes("let pickingFolder = $state(false);"), "CloudClean.svelte must track pickingFolder");
  assert.ok(cloudCleanSrc.includes("createMonotonicSeq"), "CloudClean.svelte must use createMonotonicSeq");
  assert.ok(
    /async function addFolder\(\)[\s\S]*?if \(scanning \|\| working \|\| pickingFolder\) return;[\s\S]*?pickingFolder = true;[\s\S]*?await api\.pickFolder[\s\S]*?finally\s*\{\s*pickingFolder = false;\s*\}/.test(
      cloudCleanSrc
    ),
    "CloudClean.svelte addFolder must lock pickingFolder in try/finally"
  );
  assert.ok(
    /async function runAction\(\)[\s\S]*?if \(!selectedPaths\.length \|\| working \|\| pickingFolder \|\| scanning\) return;[\s\S]*?const targetCat = cat;[\s\S]*?const pathsToAct = \[\.\.\.selectedPaths\];[\s\S]*?pickingFolder = true;[\s\S]*?await api\s*\.pickFolder[\s\S]*?finally\s*\{\s*pickingFolder = false;\s*\}[\s\S]*?!cleanGuard\.isCurrent\(seq\) \|\| working \|\| scanning \|\| cat !== targetCat[\s\S]*?offloadFiles\(pathsToAct, target\)/.test(
      cloudCleanSrc
    ),
    "CloudClean.svelte runAction must snapshot targetCat and pathsToAct pre-await and guard pickingFolder + cleanGuard across await api.pickFolder"
  );
  assert.ok(
    /onclick=\{addFolder\}\s+disabled=\{scanning \|\| working \|\| pickingFolder\}/.test(cloudCleanSrc),
    "CloudClean + Add Folder button must disable during scanning || working || pickingFolder"
  );
  assert.ok(
    /disabled=\{working \|\| pickingFolder\}[\s\S]*?cat = c\.id/.test(cloudCleanSrc),
    "CloudClean category tabs must disable during working || pickingFolder"
  );
  assert.ok(
    /onclick=\{\(\) => toggleAll\(true\)\}\s+disabled=\{working \|\| pickingFolder\}/.test(cloudCleanSrc) &&
      /onclick=\{\(\) => toggleAll\(false\)\}\s+disabled=\{working \|\| pickingFolder\}/.test(cloudCleanSrc),
    "CloudClean Select All / Clear Selection must disable during working || pickingFolder"
  );
  assert.ok(
    /onclick=\{runAction\}\s+disabled=\{!selectedPaths\.length \|\| working \|\| pickingFolder\}/.test(cloudCleanSrc),
    "CloudClean Move action button must disable during working || pickingFolder"
  );

  const shredderSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/Shredder.svelte"), "utf8");
  assert.ok(shredderSrc.includes("let picking = $state(false);"), "Shredder.svelte must track picking");
  assert.ok(
    /async function browseWipeFolder\(\)[\s\S]*?if \(busy \|\| picking\) return;[\s\S]*?confirmingShred = false;\s*confirmingWipe = false;\s*picking = true;[\s\S]*?await api\.pickFolder[\s\S]*?finally\s*\{\s*picking = false;\s*\}/.test(
      shredderSrc
    ),
    "Shredder browseWipeFolder must clear confirmations before await api.pickFolder and wrap picking in try/finally"
  );
  assert.ok(
    /async function browseFileToShred\(\)[\s\S]*?if \(busy \|\| picking\) return;[\s\S]*?confirmingShred = false;\s*confirmingWipe = false;\s*picking = true;[\s\S]*?await api\.pickFile[\s\S]*?finally\s*\{\s*picking = false;\s*\}/.test(
      shredderSrc
    ),
    "Shredder browseFileToShred must clear confirmations before await api.pickFile and wrap picking in try/finally"
  );
  assert.ok(
    /onclick=\{browseFileToShred\}\s+disabled=\{busy \|\| picking\}/.test(shredderSrc) &&
      /onclick=\{handleShred\}\s+disabled=\{busy \|\| picking\}/.test(shredderSrc) &&
      /disabled=\{busy \|\| picking\}\s+onclick=\{browseWipeFolder\}/.test(shredderSrc) &&
      /disabled=\{!freeSpaceWipeAllowed \|\| busy \|\| picking \|\| !wipeTargetPath\}/.test(shredderSrc),
    "Shredder controls (Choose/Change, Shred Forever/Confirm Shred, Choose Folder, Zero Free Space) must disable on busy || picking"
  );

  // Simulated async addFile vs encrypt race: encrypt cannot start while pickingFolder is true,
  // and if vaultGuard is invalidated mid-pick, stale addFile result never appends to pendingFiles.
  const vaultGuard = createMonotonicSeq();
  let vaultBusy = false;
  let pickingFolder = false;
  let pendingFiles = ["C:\\Docs\\existing.pdf"];
  let encryptedBatches = [];

  async function simAddFile(pickDelayMs, pickedPath) {
    if (vaultBusy || pickingFolder) return "blocked";
    const seq = vaultGuard.next();
    pickingFolder = true;
    try {
      await new Promise((r) => setTimeout(r, pickDelayMs));
    } finally {
      pickingFolder = false;
    }
    if (!vaultGuard.isCurrent(seq) || vaultBusy) return "stale";
    if (pickedPath && !pendingFiles.includes(pickedPath)) {
      pendingFiles = [...pendingFiles, pickedPath];
    }
    return "added";
  }

  async function simEncrypt() {
    if (vaultBusy || pickingFolder) return "blocked";
    vaultBusy = true;
    try {
      await new Promise((r) => setTimeout(r, 15));
      encryptedBatches.push([...pendingFiles]);
      pendingFiles = [];
      return "encrypted";
    } finally {
      vaultBusy = false;
    }
  }

  const addPromise = simAddFile(30, "C:\\Docs\\second.pdf");
  const blockedEncrypt = await simEncrypt();
  assert.equal(blockedEncrypt, "blocked", "encrypt must be blocked while addFile picker is open");
  assert.equal(await addPromise, "added");
  assert.deepEqual(pendingFiles, ["C:\\Docs\\existing.pdf", "C:\\Docs\\second.pdf"]);

  assert.equal(await simEncrypt(), "encrypted");
  assert.deepEqual(encryptedBatches[0], ["C:\\Docs\\existing.pdf", "C:\\Docs\\second.pdf"]);
  assert.deepEqual(pendingFiles, []);

  // Also test stale addFile when vaultGuard is invalidated while picker is open
  const staleAddPromise = simAddFile(30, "C:\\Docs\\dropped.pdf");
  vaultGuard.invalidate();
  assert.equal(await staleAddPromise, "stale");
  assert.deepEqual(pendingFiles, [], "Stale addFile after vaultGuard.invalidate() must not mutate pendingFiles");
});

test("Tier-5 Round 5: Cleaner Restore All serialization, CloudProtection syncBusy guards, and ActivateModal telemetry gate", () => {
  // 1. Cleaner.svelte: no unbounded concurrent Promise.allSettled(...restoreQuarantineItem...)
  const cleanerSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/Cleaner.svelte"), "utf8");
  const restoreAllMatch = cleanerSrc.match(
    /async function restoreAllQuarantined\(\)[\s\S]*?finally\s*\{\s*restoringAll = false;\s*\}\s*\}/
  );
  assert.ok(restoreAllMatch, "Cleaner.svelte restoreAllQuarantined function must exist");
  assert.equal(
    restoreAllMatch[0].includes("Promise.allSettled"),
    false,
    "Cleaner.svelte restoreAllQuarantined must not use Promise.allSettled"
  );
  assert.equal(
    /items\.map\([\s\S]*?restoreQuarantineItem/.test(restoreAllMatch[0]),
    false,
    "Cleaner.svelte restoreAllQuarantined must not fire concurrent items.map(...restoreQuarantineItem...)"
  );
  assert.ok(
    /for \(const item of items\)[\s\S]*?await api\.restoreQuarantineItem\(item\.id\)/.test(restoreAllMatch[0]),
    "Cleaner.svelte restoreAllQuarantined must serialize restoreQuarantineItem calls sequentially"
  );
  assert.ok(
    /disabled=\{restoringAll \|\| !!restoringIds\[q\.id\]\}[\s\S]*?onclick=\{\(\) => restoreQuarantined\(q\)\}/.test(cleanerSrc) &&
      /disabled=\{restoringAll \|\| Object\.keys\(restoringIds\)\.length > 0\}[\s\S]*?onclick=\{restoreAllQuarantined\}/.test(cleanerSrc),
    "Cleaner.svelte Restore & Restore All buttons must disable while restoringAll or single-item restore is in flight"
  );

  // 2. CloudProtection.svelte: syncBusy re-entrancy guards & disabled Save Rule / Remove buttons
  const cloudSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/CloudProtection.svelte"), "utf8");
  assert.ok(
    /async function runPair\([^)]*\)\s*\{\s*if \(syncBusy !== null\) return;/.test(cloudSrc),
    "CloudProtection.svelte runPair must guard if (syncBusy !== null) return"
  );
  assert.ok(
    /async function addPair\(\)\s*\{\s*if \(syncBusy !== null/.test(cloudSrc),
    "CloudProtection.svelte addPair must guard syncBusy !== null"
  );
  assert.ok(
    /async function removePair\([^)]*\)\s*\{\s*if \(syncBusy !== null\) return;/.test(cloudSrc),
    "CloudProtection.svelte removePair must guard if (syncBusy !== null) return"
  );
  assert.ok(
    /onclick=\{addPair\}\s+disabled=\{!syncSource \|\| !syncDest \|\| syncBusy !== null\}/.test(cloudSrc),
    "CloudProtection.svelte Save Rule button must disable while syncBusy !== null"
  );
  assert.ok(
    /onclick=\{\(\) => removePair\(p\.id\)\}\s+disabled=\{syncBusy !== null\}/.test(cloudSrc),
    "CloudProtection.svelte Remove button must disable while syncBusy !== null"
  );

  // 3. ActivateModal.svelte: /v1/conversion/offer gated behind telemetry_enabled
  const modalSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/ActivateModal.svelte"), "utf8");
  const effectMatch = modalSrc.match(/\$effect\(\(\) => \{[\s\S]*?\}\);/);
  assert.ok(effectMatch, "ActivateModal.svelte $effect block must exist");
  const effectBody = effectMatch[0];
  const gateIdx = effectBody.indexOf("if (!isTelemetryEnabled() || !info.preferences?.telemetry_enabled)");
  const offerIdx = effectBody.indexOf("/v1/conversion/offer");
  assert.ok(gateIdx >= 0, "ActivateModal.svelte must check !isTelemetryEnabled() || !info.preferences?.telemetry_enabled");
  assert.ok(offerIdx >= 0, "ActivateModal.svelte must reference /v1/conversion/offer");
  assert.ok(
    gateIdx < offerIdx,
    "ActivateModal.svelte must gate /v1/conversion/offer behind telemetry_enabled before sending hardware_id"
  );
});

test("Tier-5 Round 6: Cleaner single-item restoreQuarantined re-entrancy & Restore All overlap guards", async () => {
  const cleanerSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/Cleaner.svelte"), "utf8");
  assert.ok(
    cleanerSrc.includes("let restoringIds = $state<Record<string, boolean>>({});"),
    "Cleaner.svelte must track in-flight single-item restores via reactive restoringIds"
  );

  const restoreSingleMatch = cleanerSrc.match(
    /async function restoreQuarantined\(item: QuarantineEntry\)\s*\{[\s\S]*?finally\s*\{[\s\S]*?\}\s*\}/
  );
  assert.ok(restoreSingleMatch, "Cleaner.svelte restoreQuarantined function with finally cleanup must exist");
  assert.ok(
    /if \(restoringAll \|\| restoringIds\[item\.id\]\) return;/.test(restoreSingleMatch[0]),
    "restoreQuarantined must guard against restoringAll and duplicate in-flight item.id"
  );
  assert.ok(
    /restoringIds = \{ \.\.\.restoringIds, \[item\.id\]: true \};[\s\S]*?await api\.restoreQuarantineItem\(item\.id\)/.test(
      restoreSingleMatch[0]
    ),
    "restoreQuarantined must mark item.id in restoringIds before awaiting restoreQuarantineItem"
  );
  assert.ok(
    /finally\s*\{[\s\S]*?const \{ \[item\.id\]: _, \.\.\.rest \} = restoringIds;\s*restoringIds = rest;\s*\}/.test(
      restoreSingleMatch[0]
    ),
    "restoreQuarantined must clear item.id from restoringIds in finally"
  );

  const restoreAllMatch = cleanerSrc.match(
    /async function restoreAllQuarantined\(\)\s*\{[\s\S]*?finally\s*\{\s*restoringAll = false;\s*\}\s*\}/
  );
  assert.ok(restoreAllMatch, "Cleaner.svelte restoreAllQuarantined must exist");
  assert.ok(
    /if \(!quarantine\.length \|\| restoringAll \|\| Object\.keys\(restoringIds\)\.length > 0\) return;/.test(
      restoreAllMatch[0]
    ),
    "restoreAllQuarantined must refuse to start while any single-item restore is in flight"
  );
  assert.ok(
    /disabled=\{restoringAll \|\| !!restoringIds\[q\.id\]\}[\s\S]*?onclick=\{\(\) => restoreQuarantined\(q\)\}/.test(
      cleanerSrc
    ),
    "Per-row Restore button must disable while restoringAll || !!restoringIds[q.id]"
  );
  assert.ok(
    /disabled=\{restoringAll \|\| Object\.keys\(restoringIds\)\.length > 0\}[\s\S]*?onclick=\{restoreAllQuarantined\}/.test(
      cleanerSrc
    ),
    "Restore All button must disable while restoringAll || Object.keys(restoringIds).length > 0"
  );

  // Behavioral simulation: double-click Restore + immediate Restore All against serialized manifest
  let manifest = [
    { id: "q1", file_name: "old.log" },
    { id: "q2", file_name: "cache.bin" },
  ];
  let quarantine = [...manifest];
  let restoringAll = false;
  let restoringIds = {};
  let error = null;
  const ipcCalls = [];

  async function mockRestoreIpc(id) {
    ipcCalls.push(id);
    await new Promise((r) => setTimeout(r, 15));
    const idx = manifest.findIndex((m) => m.id === id);
    if (idx === -1) throw new Error(`Quarantine item ${id} not found`);
    manifest.splice(idx, 1);
  }

  async function simRestoreSingle(item) {
    if (restoringAll || restoringIds[item.id]) return;
    restoringIds = { ...restoringIds, [item.id]: true };
    try {
      await mockRestoreIpc(item.id);
      quarantine = quarantine.filter((q) => q.id !== item.id);
    } catch (e) {
      error = e.message;
    } finally {
      const { [item.id]: _, ...rest } = restoringIds;
      restoringIds = rest;
    }
  }

  async function simRestoreAll() {
    if (!quarantine.length || restoringAll || Object.keys(restoringIds).length > 0) return;
    restoringAll = true;
    try {
      for (const item of [...quarantine]) {
        await mockRestoreIpc(item.id);
      }
      quarantine = [...manifest];
    } finally {
      restoringAll = false;
    }
  }

  // Fire double-click on q1 + immediate Restore All
  await Promise.all([
    simRestoreSingle(quarantine[0]),
    simRestoreSingle(quarantine[0]),
    simRestoreAll(),
  ]);
  assert.equal(error, null, "Duplicate Restore + Restore All must not produce spurious not-found error");
  assert.deepEqual(ipcCalls, ["q1"], "Exactly one IPC call must fire for q1");
  assert.deepEqual(restoringIds, {});
  assert.deepEqual(
    quarantine.map((q) => q.id),
    ["q2"]
  );

  await simRestoreAll();
  assert.deepEqual(ipcCalls, ["q1", "q2"]);
  assert.deepEqual(quarantine, []);
});

test("Tier-5 Round 7: Apps.svelte restoreRegBackup per-ID re-entrancy & button disabled guards", async () => {
  const appsSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/Apps.svelte"), "utf8");
  assert.ok(
    appsSrc.includes("let restoringBackupIds = $state<Record<string, boolean>>({});"),
    "Apps.svelte must track in-flight registry backup restores via restoringBackupIds"
  );

  const restoreFnMatch = appsSrc.match(
    /async function restoreRegBackup\(backup: RegistryBackupEntry\)\s*\{[\s\S]*?finally\s*\{[\s\S]*?\}\s*\}/
  );
  assert.ok(restoreFnMatch, "Apps.svelte restoreRegBackup function with finally cleanup must exist");
  assert.ok(
    /if \(restoringBackupIds\[backup\.id\]\) return;/.test(restoreFnMatch[0]),
    "restoreRegBackup must return early if restoringBackupIds[backup.id] is already true"
  );
  assert.ok(
    /restoringBackupIds = \{ \.\.\.restoringBackupIds, \[backup\.id\]: true \};[\s\S]*?await api\.restoreRegistryBackup\(backup\.id\)/.test(
      restoreFnMatch[0]
    ),
    "restoreRegBackup must mark backup.id in restoringBackupIds before awaiting restoreRegistryBackup"
  );
  assert.ok(
    /finally\s*\{[\s\S]*?const \{ \[backup\.id\]: _, \.\.\.rest \} = restoringBackupIds;\s*restoringBackupIds = rest;\s*\}/.test(
      restoreFnMatch[0]
    ),
    "restoreRegBackup must clear backup.id from restoringBackupIds in finally"
  );

  assert.ok(
    /disabled=\{!!restoringBackupIds\[bkp\.id\]\}[\s\S]*?onclick=\{\(\) => restoreRegBackup\(bkp\)\}[\s\S]*?\{restoringBackupIds\[bkp\.id\] \? "Restoring…" : "Restore"\}/.test(
      appsSrc
    ),
    "Apps.svelte Registry Backup Restore button must bind disabled={!!restoringBackupIds[bkp.id]} and show Restoring… label"
  );

  // Behavioral simulation: double-click on reg_1 + simultaneous click on reg_2 against serialized backend manifest
  let diskBackups = [
    { id: "reg_1", name: "AppOne" },
    { id: "reg_2", name: "AppTwo" },
  ];
  let regBackups = [...diskBackups];
  let restoringBackupIds = {};
  let error = null;
  const ipcCalls = [];
  let lockChain = Promise.resolve();

  function withBackupLock(fn) {
    const run = lockChain.then(fn, fn);
    lockChain = run.catch(() => {});
    return run;
  }

  let failOnceId = null;
  async function mockRestoreBackupIpc(id) {
    ipcCalls.push(id);
    await new Promise((r) => setTimeout(r, 15));
    return withBackupLock(async () => {
      if (failOnceId === id) {
        failOnceId = null;
        throw new Error("Simulated transient registry error");
      }
      const idx = diskBackups.findIndex((b) => b.id === id);
      if (idx === -1) throw new Error(`Registry backup ${id} not found`);
      diskBackups.splice(idx, 1);
    });
  }

  async function simRestoreRegBackup(backup) {
    if (restoringBackupIds[backup.id]) return;
    restoringBackupIds = { ...restoringBackupIds, [backup.id]: true };
    error = null;
    try {
      await mockRestoreBackupIpc(backup.id);
      regBackups = regBackups.filter((b) => b.id !== backup.id);
    } catch (e) {
      error = e.message;
    } finally {
      const { [backup.id]: _, ...rest } = restoringBackupIds;
      restoringBackupIds = rest;
    }
  }

  // Double-click reg_1 while simultaneously clicking reg_2
  const b1 = regBackups[0];
  const b2 = regBackups[1];
  await Promise.all([
    simRestoreRegBackup(b1),
    simRestoreRegBackup(b1),
    simRestoreRegBackup(b2),
  ]);
  assert.equal(error, null, "Duplicate click on reg_1 + concurrent reg_2 must not produce spurious error");
  assert.deepEqual(ipcCalls, ["reg_1", "reg_2"], "reg_1 must only invoke backend once despite double-click");
  assert.deepEqual(diskBackups, [], "Serialized backend must remove both reg_1 and reg_2 without resurrection");
  assert.deepEqual(regBackups, []);
  assert.deepEqual(restoringBackupIds, {});

  // Error recovery: restoringBackupIds must clear in finally so retry succeeds
  diskBackups = [{ id: "reg_3", name: "AppThree" }];
  regBackups = [...diskBackups];
  failOnceId = "reg_3";
  await simRestoreRegBackup(regBackups[0]);
  assert.equal(error, "Simulated transient registry error");
  assert.deepEqual(restoringBackupIds, {}, "restoringBackupIds must clear on error");
  assert.equal(regBackups.length, 1);

  await simRestoreRegBackup(regBackups[0]);
  assert.equal(error, null);
  assert.deepEqual(diskBackups, []);
  assert.deepEqual(regBackups, []);
  assert.deepEqual(restoringBackupIds, {});
});

test("Tier-5 Round 8: Schedule, Performance, Apps, and Privacy re-entrancy & stale-snapshot guards", async () => {
  // 1. Schedule.svelte: runningNow || saving disables schedule controls & triggerNow merges only run-status fields
  const scheduleSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/Schedule.svelte"), "utf8");
  assert.ok(
    /disabled=\{runningNow \|\| loading \|\| saving\} onclick=\{triggerNow\}/.test(scheduleSrc),
    "Schedule.svelte Run Now button must disable on runningNow || loading || saving"
  );
  const disabledScheduleInputs = scheduleSrc.match(/disabled=\{runningNow \|\| saving\}/g) ?? [];
  assert.ok(
    disabledScheduleInputs.length >= 10,
    `Schedule.svelte must disable all schedule switches, frequency pills, time/day inputs, and category controls while runningNow || saving (found ${disabledScheduleInputs.length})`
  );
  const triggerNowMatch = scheduleSrc.match(/async function triggerNow\(\)\s*\{[\s\S]*?finally\s*\{\s*runningNow = false;\s*\}\s*\}/);
  assert.ok(triggerNowMatch, "Schedule.svelte triggerNow function must exist");
  assert.ok(
    /if \(runningNow \|\| saving\) return;/.test(triggerNowMatch[0]),
    "triggerNow must guard against runningNow || saving"
  );
  assert.equal(
    /\n\s*config = updated;/.test(triggerNowMatch[0]),
    false,
    "triggerNow must NOT clobber user config fields with `config = updated;`"
  );
  assert.ok(
    /config = \{\s*\.\.\.config,\s*os_task_registered: updated\.os_task_registered,\s*last_run_at: updated\.last_run_at,\s*last_bytes_found: updated\.last_bytes_found,\s*last_bytes_freed: updated\.last_bytes_freed,\s*last_files_removed: updated\.last_files_removed,\s*last_cloud_files_synced: updated\.last_cloud_files_synced,\s*last_cloud_bytes_synced: updated\.last_cloud_bytes_synced,?\s*\};/.test(
      triggerNowMatch[0]
    ),
    "triggerNow must merge only run-status fields into config"
  );

  // 2. Performance.svelte: saveTabsNow vs removeTabSession & restoreSession mutual exclusion
  const perfSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/Performance.svelte"), "utf8");
  assert.ok(
    /async function saveTabsNow\(\)\s*\{\s*if \(savingTabs \|\| deletingSession !== null \|\| restoringSession !== null\) return;/.test(perfSrc),
    "Performance.svelte saveTabsNow must guard savingTabs || deletingSession !== null || restoringSession !== null"
  );
  assert.ok(
    /async function removeTabSession\(id: string\)\s*\{\s*if \(savingTabs \|\| deletingSession !== null\) return;/.test(perfSrc),
    "Performance.svelte removeTabSession must guard savingTabs || deletingSession !== null"
  );
  assert.ok(
    /disabled=\{savingTabs \|\| deletingSession !== null \|\| restoringSession !== null\}\s+onclick=\{saveTabsNow\}/.test(perfSrc),
    "Performance.svelte Save Current Tabs button must disable while savingTabs || deletingSession !== null || restoringSession !== null"
  );
  assert.ok(
    /disabled=\{savingTabs \|\| deletingSession !== null \|\| restoringSession === snap\.id\}\s+onclick=\{\(\) => removeTabSession\(snap\.id\)\}/.test(
      perfSrc
    ),
    "Performance.svelte delete tab session button must disable while savingTabs || deletingSession !== null"
  );

  // 3. Apps.svelte: fixingRegKeys, uninstallingId, and Scan vs Clean Leftovers mutual exclusion
  const appsSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/Apps.svelte"), "utf8");
  assert.ok(
    appsSrc.includes("let fixingRegKeys = $state<Record<string, boolean>>({});"),
    "Apps.svelte must track in-flight registry fixes via fixingRegKeys"
  );
  assert.ok(
    appsSrc.includes("let uninstallingId = $state<string | null>(null);"),
    "Apps.svelte must track in-flight single uninstall via uninstallingId"
  );
  const fixRegMatch = appsSrc.match(/async function fixRegistry\(issue: RegistryIssue\)\s*\{[\s\S]*?finally\s*\{[\s\S]*?\}\s*\}/);
  assert.ok(fixRegMatch, "Apps.svelte fixRegistry with finally cleanup must exist");
  assert.ok(
    /if \(fixingRegKeys\[issue\.key\] \|\| cleaningOrphans \|\| orphansLoading\) return;[\s\S]*?fixingRegKeys = \{ \.\.\.fixingRegKeys, \[issue\.key\]: true \};[\s\S]*?finally\s*\{[\s\S]*?const \{ \[issue\.key\]: _, \.\.\.rest \} = fixingRegKeys;\s*fixingRegKeys = rest;\s*\}/.test(
      fixRegMatch[0]
    ),
    "fixRegistry must guard pre-await and clean up fixingRegKeys in finally"
  );
  assert.ok(
    /disabled=\{!!fixingRegKeys\[reg\.key\] \|\| cleaningOrphans \|\| orphansLoading\}\s+onclick=\{\(\) => requestFixRegistry\(reg\)\}/.test(
      appsSrc
    ),
    "Apps.svelte Fix button must bind disabled={!!fixingRegKeys[reg.key] || cleaningOrphans || orphansLoading}"
  );
  assert.ok(
    /disabled=\{orphansLoading \|\| cleaningOrphans\}\s+onclick=\{scanAllOrphans\}/.test(appsSrc),
    "Apps.svelte Scan button must disable during orphansLoading || cleaningOrphans"
  );
  assert.ok(
    /disabled=\{cleaningOrphans \|\| orphansLoading \|\| totalOrphanCount === 0\}\s+onclick=\{requestCleanAllOrphans\}/.test(
      appsSrc
    ),
    "Apps.svelte Clean Leftovers button must disable during cleaningOrphans || orphansLoading || totalOrphanCount === 0"
  );
  const uninstallMatch = appsSrc.match(/async function uninstall\(app: InstalledApp\)\s*\{[\s\S]*?finally\s*\{\s*uninstallingId = null;\s*\}\s*\}/);
  assert.ok(uninstallMatch, "Apps.svelte uninstall with finally cleanup must exist");
  assert.ok(
    /if \(batchRunning \|\| uninstallingId !== null\) return;[\s\S]*?uninstallingId = app\.id;[\s\S]*?await api\.uninstallApp\(app\.id\)/.test(
      uninstallMatch[0]
    ),
    "uninstall must guard duplicate/batch calls and set uninstallingId before awaiting"
  );
  assert.ok(
    /disabled=\{batchRunning \|\| uninstallingId === app\.id\}\s+onclick=\{\(\) => uninstall\(app\)\}/.test(appsSrc),
    "Apps.svelte Uninstall button must bind disabled={batchRunning || uninstallingId === app.id}"
  );

  // 4. Privacy.svelte: updatingAllowlist guard & disabled Add / × buttons
  const privacySrc = fs.readFileSync(path.join(APP_ROOT, "src/components/Privacy.svelte"), "utf8");
  assert.ok(
    privacySrc.includes("let updatingAllowlist = $state(false);"),
    "Privacy.svelte must track updatingAllowlist"
  );
  const addDomMatch = privacySrc.match(/async function addAllowedDomain\(\)\s*\{[\s\S]*?finally\s*\{\s*updatingAllowlist = false;\s*\}\s*\}/);
  const rmDomMatch = privacySrc.match(/async function removeAllowedDomain\(domain: string\)\s*\{[\s\S]*?finally\s*\{\s*updatingAllowlist = false;\s*\}\s*\}/);
  assert.ok(addDomMatch && /if \(updatingAllowlist\) return;[\s\S]*?updatingAllowlist = true;/.test(addDomMatch[0]), "addAllowedDomain must guard and wrap updatingAllowlist in try/finally");
  assert.ok(rmDomMatch && /if \(updatingAllowlist\) return;[\s\S]*?updatingAllowlist = true;/.test(rmDomMatch[0]), "removeAllowedDomain must guard and wrap updatingAllowlist in try/finally");
  assert.ok(
    /disabled=\{updatingAllowlist\}[\s\S]*?onclick=\{addAllowedDomain\}/.test(privacySrc) &&
      /disabled=\{updatingAllowlist\}\s+onclick=\{\(\) => removeAllowedDomain\(dom\)\}/.test(privacySrc),
    "Privacy.svelte Add and × buttons must disable while updatingAllowlist is true"
  );

  // Behavioral simulations for Round 8 guards
  // A) Apps.svelte double-click fixRegistry & uninstall
  let fixingRegKeys = {};
  const fixCalls = [];
  async function simFixReg(key) {
    if (fixingRegKeys[key]) return;
    fixingRegKeys = { ...fixingRegKeys, [key]: true };
    try {
      fixCalls.push(key);
      await new Promise((r) => setTimeout(r, 15));
    } finally {
      const { [key]: _, ...rest } = fixingRegKeys;
      fixingRegKeys = rest;
    }
  }
  await Promise.all([simFixReg("HKCU\\Run\\Ghost"), simFixReg("HKCU\\Run\\Ghost")]);
  assert.deepEqual(fixCalls, ["HKCU\\Run\\Ghost"], "Duplicate Fix clicks must invoke IPC only once");
  assert.deepEqual(fixingRegKeys, {});

  let uninstallingId = null;
  const uninstallCalls = [];
  async function simUninstall(id) {
    if (uninstallingId !== null) return;
    uninstallingId = id;
    try {
      uninstallCalls.push(id);
      await new Promise((r) => setTimeout(r, 15));
    } finally {
      uninstallingId = null;
    }
  }
  await Promise.all([simUninstall("app_1"), simUninstall("app_1"), simUninstall("app_2")]);
  assert.deepEqual(uninstallCalls, ["app_1"], "Concurrent uninstall clicks must serialize via uninstallingId");
  assert.equal(uninstallingId, null);

  // B) Privacy.svelte updatingAllowlist prevents stale-closure resurrection
  let cookieAllowlist = ["google.com", "github.com", "stripe.com"];
  let updatingAllowlist = false;
  async function simRemoveDomain(domain) {
    if (updatingAllowlist) return false;
    updatingAllowlist = true;
    try {
      const next = cookieAllowlist.filter((d) => d !== domain);
      await new Promise((r) => setTimeout(r, 15));
      cookieAllowlist = next;
      return true;
    } finally {
      updatingAllowlist = false;
    }
  }
  const [r1, r2] = await Promise.all([simRemoveDomain("google.com"), simRemoveDomain("github.com")]);
  assert.equal(r1, true);
  assert.equal(r2, false, "Second remove while in-flight must be rejected so google.com is not resurrected");
  assert.deepEqual(cookieAllowlist, ["github.com", "stripe.com"]);
  assert.equal(await simRemoveDomain("github.com"), true);
  assert.deepEqual(cookieAllowlist, ["stripe.com"]);
});

test("Tier-5 Round 9: Performance busyAutopilot/saveTabsNow, Apps upgradePkg, and Cleaner savingPrefs/customRuleBusy guards", async () => {
  // 1. Performance.svelte source invariants
  const perfSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/Performance.svelte"), "utf8");
  for (const [fnName, tag] of [
    ["toggleChargeLimit", "limit"],
    ["toggleThermal", "thermal"],
    ["toggleSleepTabs", "tabs"],
  ]) {
    const fnMatch = perfSrc.match(
      new RegExp(`async function ${fnName}\\([^)]*\\)\\s*\\{[\\s\\S]*?finally\\s*\\{\\s*busyAutopilot = null;\\s*\\}\\s*\\}`)
    );
    assert.ok(fnMatch, `Performance.svelte ${fnName} with finally busyAutopilot cleanup must exist`);
    assert.ok(
      /if \(busyAutopilot !== null\)/.test(fnMatch[0]),
      `${fnName} must guard if (busyAutopilot !== null) before mutating busyAutopilot`
    );
    assert.ok(
      fnMatch[0].includes(`busyAutopilot = "${tag}";`),
      `${fnName} must set busyAutopilot = "${tag}"`
    );
  }
  assert.ok(
    /disabled=\{busyAutopilot !== null \|\| \(diag != null && !diag\.has_battery\)\}/.test(perfSrc),
    "80% Charge Alert switch must disable whenever busyAutopilot !== null"
  );
  const genericBusySwitches = perfSrc.match(/disabled=\{busyAutopilot !== null\}/g) ?? [];
  assert.equal(
    genericBusySwitches.length,
    2,
    "Pause Unused Browser Tabs and Cool & Quiet switches must both bind disabled={busyAutopilot !== null}"
  );
  assert.ok(
    /async function saveTabsNow\(\)\s*\{\s*if \(savingTabs \|\| deletingSession !== null \|\| restoringSession !== null\) return;/.test(
      perfSrc
    ),
    "saveTabsNow must check restoringSession !== null"
  );
  assert.ok(
    /disabled=\{savingTabs \|\| deletingSession !== null \|\| restoringSession !== null\}\s+onclick=\{saveTabsNow\}/.test(
      perfSrc
    ),
    "Save Current Tabs button must disable when restoringSession !== null"
  );

  // 2. Apps.svelte source invariants
  const appsSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/Apps.svelte"), "utf8");
  const upgradeMatch = appsSrc.match(
    /async function upgradePkg\(pkg: OutdatedApp\)\s*\{[\s\S]*?finally\s*\{\s*upgradingId = null;\s*\}\s*\}/
  );
  assert.ok(upgradeMatch, "Apps.svelte upgradePkg with finally upgradingId cleanup must exist");
  assert.ok(
    /if \(upgradingId !== null \|\| batchRunning \|\| uninstallingId !== null\) return;[\s\S]*?upgradingId = pkg\.id;/.test(
      upgradeMatch[0]
    ),
    "upgradePkg must guard upgradingId !== null || batchRunning || uninstallingId !== null before setting upgradingId"
  );
  assert.ok(
    /disabled=\{upgradingId !== null \|\| batchRunning \|\| uninstallingId !== null\}\s+onclick=\{\(\) => upgradePkg\(pkg\)\}/.test(
      appsSrc
    ),
    "Apps.svelte Update button must disable while upgradingId !== null || batchRunning || uninstallingId !== null"
  );

  // 3. Cleaner.svelte source invariants (defense-in-depth)
  const cleanerSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/Cleaner.svelte"), "utf8");
  assert.ok(cleanerSrc.includes("let savingPrefs = $state(false);"), "Cleaner.svelte must track savingPrefs");
  const budgetFnMatch = cleanerSrc.match(
    /async function setQuarantineBudgetGb\(gb: number\)\s*\{[\s\S]*?finally\s*\{\s*savingPrefs = false;\s*\}\s*\}/
  );
  assert.ok(budgetFnMatch, "Cleaner.svelte setQuarantineBudgetGb with finally savingPrefs cleanup must exist");
  assert.ok(
    /if \(savingPrefs\) return;[\s\S]*?savingPrefs = true;[\s\S]*?await api\.saveUiPreferences/.test(
      budgetFnMatch[0]
    ),
    "setQuarantineBudgetGb must guard savingPrefs before awaiting saveUiPreferences"
  );
  assert.ok(
    /disabled=\{savingPrefs\}\s+onclick=\{\(\) => void setQuarantineBudgetGb\(gb\)\}/.test(cleanerSrc),
    "Quarantine budget pills must disable while savingPrefs is true"
  );
  for (const fnName of ["addQuickCustomRule", "importCustomRulesFromJson", "deleteCustomRule"]) {
    const m = cleanerSrc.match(
      new RegExp(`async function ${fnName}\\([^)]*\\)\\s*\\{[\\s\\S]*?finally\\s*\\{\\s*customRuleBusy = false;\\s*\\}\\s*\\}`)
    );
    assert.ok(m, `Cleaner.svelte ${fnName} must exist`);
    assert.ok(
      /^\s*async function [^{]+\{\s*if \(customRuleBusy\) return;/.test(m[0]),
      `${fnName} must check if (customRuleBusy) return; before clearing errors or mutating state`
    );
  }

  // 4. Async concurrency simulations
  // A) Performance.svelte busyAutopilot & saveTabsNow
  let busyAutopilot = null;
  const autopilotCalls = [];
  let limitSawClearedWhileRunning = false;

  async function simAutopilotToggle(tag, delayMs) {
    if (busyAutopilot !== null) return false;
    busyAutopilot = tag;
    try {
      autopilotCalls.push(tag);
      await new Promise((r) => setTimeout(r, delayMs));
      if (tag === "limit" && busyAutopilot !== "limit") {
        limitSawClearedWhileRunning = true;
      }
      return true;
    } finally {
      busyAutopilot = null;
    }
  }

  const [t1, t2, t3] = await Promise.all([
    simAutopilotToggle("limit", 25),
    simAutopilotToggle("tabs", 5),
    simAutopilotToggle("thermal", 5),
  ]);
  assert.equal(t1, true);
  assert.equal(t2, false, "Concurrent tabs toggle must be blocked while limit is running");
  assert.equal(t3, false, "Concurrent thermal toggle must be blocked while limit is running");
  assert.deepEqual(autopilotCalls, ["limit"]);
  assert.equal(limitSawClearedWhileRunning, false);
  assert.equal(busyAutopilot, null);

  let savingTabs = false;
  let deletingSession = null;
  let restoringSession = "snap-1";
  let saveCalls = 0;
  async function simSaveTabsNow() {
    if (savingTabs || deletingSession !== null || restoringSession !== null) return false;
    savingTabs = true;
    try {
      saveCalls += 1;
      await new Promise((r) => setTimeout(r, 10));
      return true;
    } finally {
      savingTabs = false;
    }
  }
  assert.equal(await simSaveTabsNow(), false, "saveTabsNow must be blocked while restoringSession !== null");
  assert.equal(saveCalls, 0);
  restoringSession = null;
  assert.equal(await simSaveTabsNow(), true);
  assert.equal(saveCalls, 1);

  // B) Apps.svelte upgradePkg
  let upgradingId = null;
  let batchRunning = false;
  let uninstallingId = null;
  const upgradeCalls = [];
  let pkgASawClearedEarly = false;

  async function simUpgradePkg(id, delayMs) {
    if (upgradingId !== null || batchRunning || uninstallingId !== null) return false;
    upgradingId = id;
    try {
      upgradeCalls.push(id);
      await new Promise((r) => setTimeout(r, delayMs));
      if (id === "pkgA" && upgradingId !== "pkgA") {
        pkgASawClearedEarly = true;
      }
      return true;
    } finally {
      upgradingId = null;
    }
  }

  const [u1, u2] = await Promise.all([simUpgradePkg("pkgA", 25), simUpgradePkg("pkgB", 5)]);
  assert.equal(u1, true);
  assert.equal(u2, false, "Concurrent upgradePkg for pkgB must be blocked while pkgA is upgrading");
  assert.deepEqual(upgradeCalls, ["pkgA"]);
  assert.equal(pkgASawClearedEarly, false);
  assert.equal(upgradingId, null);

  batchRunning = true;
  assert.equal(await simUpgradePkg("pkgC", 5), false, "upgradePkg must block while batchRunning");
  batchRunning = false;
  uninstallingId = "appX";
  assert.equal(await simUpgradePkg("pkgC", 5), false, "upgradePkg must block while uninstallingId !== null");
  uninstallingId = null;

  // C) Cleaner.svelte setQuarantineBudgetGb & customRuleBusy
  let savingPrefs = false;
  let budgetGb = 5;
  const prefCalls = [];
  async function simSetBudget(gb, delayMs) {
    if (savingPrefs) return false;
    const prev = budgetGb;
    budgetGb = gb;
    savingPrefs = true;
    try {
      prefCalls.push(gb);
      await new Promise((r) => setTimeout(r, delayMs));
      return true;
    } catch {
      budgetGb = prev;
      return false;
    } finally {
      savingPrefs = false;
    }
  }
  const [b1, b2] = await Promise.all([simSetBudget(10, 20), simSetBudget(2, 5)]);
  assert.equal(b1, true);
  assert.equal(b2, false, "Rapid second budget click must be blocked while savingPrefs is true");
  assert.deepEqual(prefCalls, [10]);
  assert.equal(budgetGb, 10);
  assert.equal(savingPrefs, false);

  let customRuleBusy = false;
  const customRuleCalls = [];
  async function simCustomRuleAction(kind) {
    if (customRuleBusy) return false;
    customRuleBusy = true;
    try {
      customRuleCalls.push(kind);
      await new Promise((r) => setTimeout(r, 15));
      return true;
    } finally {
      customRuleBusy = false;
    }
  }
  const [c1, c2, c3] = await Promise.all([
    simCustomRuleAction("add"),
    simCustomRuleAction("import"),
    simCustomRuleAction("delete"),
  ]);
  assert.equal(c1, true);
  assert.equal(c2, false);
  assert.equal(c3, false);
  assert.deepEqual(customRuleCalls, ["add"]);
  assert.equal(customRuleBusy, false);
});

test("Tier-5 Round 10: Privacy.svelte scan/clean mutual & monotonic guards and Account.svelte exclusionsBusy & savingPrefs guards", async () => {
  // 1. Privacy.svelte source invariants
  const privacySrc = fs.readFileSync(path.join(APP_ROOT, "src/components/Privacy.svelte"), "utf8");
  assert.ok(privacySrc.includes("createMonotonicSeq"), "Privacy.svelte must import createMonotonicSeq");
  assert.ok(
    privacySrc.includes("const browserScanGuard = createMonotonicSeq();"),
    "Privacy.svelte must instantiate browserScanGuard = createMonotonicSeq()"
  );

  const scanBrowsersMatch = privacySrc.match(
    /async function scanBrowsers\(\)\s*\{[\s\S]*?finally\s*\{\s*scanningBrowsers = false;\s*\}\s*\}/
  );
  assert.ok(scanBrowsersMatch, "Privacy.svelte scanBrowsers function must exist");
  assert.ok(
    /if \(scanningBrowsers \|\| cleaningBrowsers\) return;/.test(scanBrowsersMatch[0]),
    "scanBrowsers must mutually guard against scanningBrowsers || cleaningBrowsers"
  );
  assert.ok(
    /const seq = browserScanGuard\.next\(\);[\s\S]*?if \(!browserScanGuard\.isCurrent\(seq\)\) return;/.test(
      scanBrowsersMatch[0]
    ),
    "scanBrowsers must check browserScanGuard.isCurrent(seq) before updating browser state"
  );

  const cleanBrowsersMatch = privacySrc.match(
    /async function cleanBrowsers\(\)\s*\{[\s\S]*?finally\s*\{\s*cleaningBrowsers = false;\s*\}\s*\}/
  );
  assert.ok(cleanBrowsersMatch, "Privacy.svelte cleanBrowsers function must exist");
  assert.ok(
    /if \(scanningBrowsers \|\| cleaningBrowsers \|\| !selectedBrowserKeys\.length\) return;/.test(cleanBrowsersMatch[0]),
    "cleanBrowsers must mutually guard against scanningBrowsers || cleaningBrowsers"
  );
  assert.ok(
    cleanBrowsersMatch[0].includes("browserScanGuard.invalidate();") &&
      /const seq = browserScanGuard\.next\(\);[\s\S]*?if \(!browserScanGuard\.isCurrent\(seq\)\) return;/.test(
        cleanBrowsersMatch[0]
      ),
    "cleanBrowsers must invalidate stale scans and verify browserScanGuard.isCurrent(seq) after post-clean scan"
  );

  assert.ok(
    /onclick=\{scanBrowsers\}\s+disabled=\{scanningBrowsers \|\| cleaningBrowsers\}/.test(privacySrc),
    "Privacy.svelte Rescan button must disable during scanningBrowsers || cleaningBrowsers"
  );
  assert.ok(
    /disabled=\{cleaningBrowsers \|\| scanningBrowsers \|\| !selectedBrowserKeys\.length \|\| \(!clearCache && !clearCookies && !clearHistory\)\}\s+onclick=\{requestCleanBrowsers\}/.test(
      privacySrc
    ),
    "Privacy.svelte Clean button must disable during cleaningBrowsers || scanningBrowsers"
  );

  // 2. Account.svelte source invariants
  const accountSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/Account.svelte"), "utf8");
  assert.ok(accountSrc.includes("createMonotonicSeq"), "Account.svelte must import createMonotonicSeq");
  assert.ok(accountSrc.includes("let exclusionsBusy = $state(false);"), "Account.svelte must track exclusionsBusy");

  for (const fnName of ["setZeroTelemetryMode", "setQuarantineBudgetGb"]) {
    const fnMatch = accountSrc.match(
      new RegExp(`async function ${fnName}\\([^)]*\\)\\s*\\{[\\s\\S]*?finally\\s*\\{\\s*savingPrefs = false;\\s*\\}\\s*\\}`)
    );
    assert.ok(fnMatch, `Account.svelte ${fnName} with finally savingPrefs cleanup must exist`);
    assert.ok(
      new RegExp(`^\\s*async function ${fnName}\\([^)]*\\)\\s*\\{\\s*if \\(savingPrefs\\) return;`).test(fnMatch[0]),
      `${fnName} must check if (savingPrefs) return; before mutating state`
    );
  }

  for (const fnName of ["addScanExclusion", "pickExclusionFolder", "removeScanExclusion"]) {
    const fnMatch = accountSrc.match(
      new RegExp(`async function ${fnName}\\([^)]*\\)\\s*\\{[\\s\\S]*?finally\\s*\\{\\s*exclusionsBusy = false;\\s*\\}\\s*\\}`)
    );
    assert.ok(fnMatch, `Account.svelte ${fnName} with finally exclusionsBusy cleanup must exist`);
    assert.ok(
      new RegExp(`^\\s*async function ${fnName}\\([^)]*\\)\\s*\\{\\s*if \\(exclusionsBusy\\) return;`).test(fnMatch[0]),
      `${fnName} must check if (exclusionsBusy) return; at entry`
    );
    assert.ok(
      fnMatch[0].includes("exclusionsGuard.next()") && fnMatch[0].includes("exclusionsGuard.isCurrent(seq)"),
      `${fnName} must guard async resolution with exclusionsGuard`
    );
  }

  assert.ok(
    /disabled=\{exclusionsBusy\}\s+onclick=\{pickExclusionFolder\}>\+ Browse Folder<\/button>/.test(accountSrc) &&
      /disabled=\{exclusionsBusy\}[\s\S]*?onkeydown=\{\(e\) => e\.key === "Enter" && !exclusionsBusy && addScanExclusion\(\)\}/.test(
        accountSrc
      ) &&
      /disabled=\{exclusionsBusy\}\s+onclick=\{addScanExclusion\}>Add<\/button>/.test(accountSrc) &&
      /disabled=\{exclusionsBusy\}\s+onclick=\{\(\) => removeScanExclusion\(ex\)\}>×<\/button>/.test(accountSrc),
    "Account.svelte + Browse Folder, exclusion input, Add, and × buttons must disable during exclusionsBusy"
  );

  // 3. Async concurrency simulations
  // A) Privacy.svelte: mutual exclusion & stale-scan suppression
  const simGuard = createMonotonicSeq();
  let scanningBrowsers = false;
  let cleaningBrowsers = false;
  let browsers = [{ id: "chrome", cache_bytes: 500_000_000 }];

  async function simScanBrowsers(delayMs, returnedBytes) {
    if (scanningBrowsers || cleaningBrowsers) return "blocked";
    const seq = simGuard.next();
    scanningBrowsers = true;
    try {
      await new Promise((r) => setTimeout(r, delayMs));
      if (!simGuard.isCurrent(seq)) return "stale";
      browsers = [{ id: "chrome", cache_bytes: returnedBytes }];
      return "scanned";
    } finally {
      scanningBrowsers = false;
    }
  }

  async function simCleanBrowsers(delayMs) {
    if (scanningBrowsers || cleaningBrowsers) return "blocked";
    simGuard.invalidate();
    const seq = simGuard.next();
    cleaningBrowsers = true;
    try {
      await new Promise((r) => setTimeout(r, delayMs));
      if (!simGuard.isCurrent(seq)) return "stale";
      browsers = [{ id: "chrome", cache_bytes: 0 }];
      return "cleaned";
    } finally {
      cleaningBrowsers = false;
    }
  }

  // Overlap direction 1: cleanBrowsers blocked while scanBrowsers is active
  const scanP = simScanBrowsers(25, 420_000_000);
  assert.equal(await simCleanBrowsers(5), "blocked", "cleanBrowsers must block while scanBrowsers is running");
  assert.equal(await scanP, "scanned");
  assert.equal(browsers[0].cache_bytes, 420_000_000);

  // Overlap direction 2: scanBrowsers blocked while cleanBrowsers is active
  const cleanP = simCleanBrowsers(25);
  assert.equal(await simScanBrowsers(5, 999_999), "blocked", "scanBrowsers must block while cleanBrowsers is running");
  assert.equal(await cleanP, "cleaned");
  assert.equal(browsers[0].cache_bytes, 0);

  // Stale-scan suppression even if an unguarded legacy scan were in-flight before clean started
  const staleSeq = simGuard.next();
  const staleInFlight = (async () => {
    await new Promise((r) => setTimeout(r, 30));
    if (!simGuard.isCurrent(staleSeq)) return "stale";
    browsers = [{ id: "chrome", cache_bytes: 500_000_000 }];
    return "overwrote";
  })();
  assert.equal(await simCleanBrowsers(10), "cleaned");
  assert.equal(await staleInFlight, "stale");
  assert.equal(browsers[0].cache_bytes, 0, "Stale scan resolving after clean must not overwrite post-clean 0 bytes");

  // B) Account.svelte: exclusionsBusy serialization + savingPrefs handler guards
  const exGuard = createMonotonicSeq();
  let diskExclusions = ["C:\\Temp\\A", "C:\\Temp\\B"];
  let uiExclusions = [];
  let exclusionsBusy = false;

  // Stale mount-time listExclusions must not clobber newer exclusion mutation
  const mountSeq = exGuard.next();
  const staleMountFetch = (async () => {
    const snapshot = [...diskExclusions];
    await new Promise((r) => setTimeout(r, 35));
    if (!exGuard.isCurrent(mountSeq)) return "stale";
    uiExclusions = snapshot;
    return "loaded";
  })();

  async function simRemoveExclusion(target, delayMs) {
    if (exclusionsBusy) return "blocked";
    const seq = exGuard.next();
    exclusionsBusy = true;
    try {
      await new Promise((r) => setTimeout(r, delayMs));
      diskExclusions = diskExclusions.filter((x) => x !== target);
      if (!exGuard.isCurrent(seq)) return "stale";
      uiExclusions = [...diskExclusions];
      return "removed";
    } finally {
      exclusionsBusy = false;
    }
  }

  async function simAddExclusion(target, delayMs) {
    if (exclusionsBusy) return "blocked";
    const seq = exGuard.next();
    exclusionsBusy = true;
    try {
      await new Promise((r) => setTimeout(r, delayMs));
      if (!diskExclusions.includes(target)) diskExclusions = [...diskExclusions, target];
      if (!exGuard.isCurrent(seq)) return "stale";
      uiExclusions = [...diskExclusions];
      return "added";
    } finally {
      exclusionsBusy = false;
    }
  }

  const [remRes, addRes] = await Promise.all([
    simRemoveExclusion("C:\\Temp\\A", 20),
    simAddExclusion("C:\\Temp\\C", 5),
  ]);
  assert.equal(remRes, "removed");
  assert.equal(addRes, "blocked", "Concurrent addScanExclusion must be blocked while removeScanExclusion is in-flight");
  assert.equal(await staleMountFetch, "stale", "Stale initial listExclusions must be discarded after mutation");
  assert.deepEqual(uiExclusions, ["C:\\Temp\\B"], "Removed exclusion A must not be resurrected");
  assert.equal(exclusionsBusy, false);

  let savingPrefs = false;
  let telemetryEnabled = false;
  let budgetGb = 5;
  const prefHistory = [];
  async function simSetZeroTelemetry(enableZero, delayMs) {
    if (savingPrefs) return false;
    telemetryEnabled = !enableZero;
    savingPrefs = true;
    try {
      prefHistory.push(["telemetry", enableZero]);
      await new Promise((r) => setTimeout(r, delayMs));
      return true;
    } finally {
      savingPrefs = false;
    }
  }
  async function simSetBudgetGb(gb, delayMs) {
    if (savingPrefs) return false;
    budgetGb = gb;
    savingPrefs = true;
    try {
      prefHistory.push(["budget", gb]);
      await new Promise((r) => setTimeout(r, delayMs));
      return true;
    } finally {
      savingPrefs = false;
    }
  }
  const [p1, p2] = await Promise.all([simSetZeroTelemetry(false, 20), simSetBudgetGb(10, 5)]);
  assert.equal(p1, true);
  assert.equal(p2, false, "Concurrent setQuarantineBudgetGb must block while savingPrefs is true");
  assert.deepEqual(prefHistory, [["telemetry", false]]);
  assert.equal(telemetryEnabled, true);
  assert.equal(budgetGb, 5);
  assert.equal(savingPrefs, false);
});

test("Tier-5 Round 11: Performance, Schedule, CloudProtection, Apps, and Cleaner async & re-entrancy guards", async () => {
  // 1. Performance.svelte source invariants
  const perfSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/Performance.svelte"), "utf8");
  assert.ok(
    /async function toggleContextMenu\([^)]*\)\s*\{[\s\S]*?if \(togglingCm !== null\)/.test(perfSrc),
    "Performance.svelte toggleContextMenu must guard if (togglingCm !== null)"
  );
  assert.ok(
    /async function runOptimizeDrive\([^)]*\)\s*\{\s*if \(optimizingDrive !== null\) return;/.test(perfSrc),
    "Performance.svelte runOptimizeDrive must guard if (optimizingDrive !== null) return;"
  );
  assert.ok(
    /async function toggleHibernation\([^)]*\)\s*\{[\s\S]*?if \(togglingHibernation\)/.test(perfSrc),
    "Performance.svelte toggleHibernation must guard if (togglingHibernation)"
  );
  assert.ok(
    /async function runMacosTask\([^)]*\)\s*\{\s*if \(macosTaskBusy !== null\) return;/.test(perfSrc),
    "Performance.svelte runMacosTask must guard if (macosTaskBusy !== null) return;"
  );
  assert.ok(
    /async function runOneClickSpeedBoost\(\)\s*\{\s*if \(boosting\) return;/.test(perfSrc),
    "Performance.svelte runOneClickSpeedBoost must guard if (boosting) return;"
  );
  assert.ok(
    /async function toggleStartupApp\([^)]*\)\s*\{[\s\S]*?if \(toggling !== null\)/.test(perfSrc),
    "Performance.svelte toggleStartupApp must guard if (toggling !== null)"
  );
  assert.ok(
    /async function closeHeavyApp\([^)]*\)\s*\{\s*if \(killingProc !== null\) return;/.test(perfSrc),
    "Performance.svelte closeHeavyApp must guard if (killingProc !== null) return;"
  );
  assert.ok(
    perfSrc.includes("disabled={toggling !== null}") &&
      perfSrc.includes("disabled={!d.optimizable || optimizingDrive !== null}") &&
      perfSrc.includes("disabled={killingProc !== null}") &&
      perfSrc.includes("disabled={!isHkcu || togglingCm !== null}") &&
      perfSrc.includes("disabled={togglingHibernation}") &&
      perfSrc.includes("disabled={macosTaskBusy !== null}") &&
      perfSrc.includes("disabled={boosting}"),
    "Performance.svelte must disable all sibling row controls while operations are in-flight"
  );

  // 2. Schedule.svelte source invariants
  const scheduleSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/Schedule.svelte"), "utf8");
  assert.ok(
    scheduleSrc.includes("let autostartBusy = $state(false);"),
    "Schedule.svelte must declare autostartBusy"
  );
  const toggleAutostartMatch = scheduleSrc.match(
    /async function toggleAutostart\([^)]*\)\s*\{[\s\S]*?finally\s*\{\s*autostartBusy = false;\s*\}\s*\}/
  );
  assert.ok(toggleAutostartMatch, "Schedule.svelte toggleAutostart with finally autostartBusy cleanup must exist");
  assert.ok(
    /if \(runningNow \|\| saving \|\| autostartBusy\)[\s\S]*?autostartBusy = true;/.test(toggleAutostartMatch[0]),
    "toggleAutostart must guard runningNow || saving || autostartBusy and set autostartBusy = true"
  );
  assert.ok(
    scheduleSrc.includes("disabled={runningNow || saving || autostartBusy}"),
    "Schedule.svelte Start with Windows checkbox must disable while autostartBusy"
  );

  // 3. CloudProtection.svelte source invariants
  const cloudSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/CloudProtection.svelte"), "utf8");
  assert.ok(
    cloudSrc.includes("let syncScheduleBusy = $state(false);"),
    "CloudProtection.svelte must declare syncScheduleBusy"
  );
  const toggleSyncMatch = cloudSrc.match(
    /async function toggleScheduleSync\([^)]*\)\s*\{[\s\S]*?finally\s*\{\s*syncScheduleBusy = false;\s*\}\s*\}/
  );
  assert.ok(toggleSyncMatch, "CloudProtection.svelte toggleScheduleSync with finally syncScheduleBusy cleanup must exist");
  assert.ok(
    /if \(syncScheduleBusy\)[\s\S]*?syncScheduleBusy = true;/.test(toggleSyncMatch[0]),
    "toggleScheduleSync must guard syncScheduleBusy and set syncScheduleBusy = true"
  );
  assert.ok(
    /disabled=\{syncScheduleBusy\}[\s\S]*?toggleScheduleSync\(target\.checked/.test(cloudSrc),
    "CloudProtection.svelte Auto-sync on schedule checkbox must disable while syncScheduleBusy"
  );

  // 4. Apps.svelte source invariants
  const appsSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/Apps.svelte"), "utf8");
  const openForceMatch = appsSrc.match(
    /async function openForceRemovePreview\(id: string\)\s*\{[\s\S]*?finally\s*\{\s*forcePreviewLoading = null;\s*\}\s*\}/
  );
  assert.ok(openForceMatch, "Apps.svelte openForceRemovePreview must exist");
  assert.ok(
    /if \(forcePreviewLoading !== null \|\| forceRemoving \|\| batchRunning \|\| uninstallingId !== null\) return;/.test(
      openForceMatch[0]
    ),
    "openForceRemovePreview must guard forcePreviewLoading !== null || forceRemoving || batchRunning || uninstallingId !== null"
  );
  const execForceMatch = appsSrc.match(
    /async function executeForceRemove\(\)\s*\{[\s\S]*?finally\s*\{\s*forceRemoving = false;\s*\}\s*\}/
  );
  assert.ok(execForceMatch, "Apps.svelte executeForceRemove must exist");
  assert.ok(
    /if \(!forcePreview \|\| forceRemoving \|\| batchRunning \|\| uninstallingId !== null\) return;/.test(
      execForceMatch[0]
    ),
    "executeForceRemove must guard !forcePreview || forceRemoving || batchRunning || uninstallingId !== null"
  );
  const disabledForceBtns =
    appsSrc.match(/disabled=\{forcePreviewLoading !== null \|\| forceRemoving \|\| batchRunning \|\| uninstallingId !== null\}/g) ?? [];
  assert.equal(
    disabledForceBtns.length,
    2,
    "Both Force Remove buttons in Apps.svelte must disable during forcePreviewLoading, forceRemoving, batchRunning, or uninstallingId"
  );

  // 5. Cleaner.svelte source invariants
  const cleanerSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/Cleaner.svelte"), "utf8");
  const pickFolderMatch = cleanerSrc.match(
    /async function pickCustomRuleFolder\(\)\s*\{[\s\S]*?finally\s*\{\s*customRuleBusy = false;\s*\}\s*\}/
  );
  assert.ok(pickFolderMatch, "Cleaner.svelte pickCustomRuleFolder with finally customRuleBusy cleanup must exist");
  assert.ok(
    /if \(customRuleBusy\) return;\s*customRuleBusy = true;/.test(pickFolderMatch[0]),
    "pickCustomRuleFolder must guard customRuleBusy and set customRuleBusy = true"
  );
  assert.ok(
    /async function executeClean\(forcePro = false\)\s*\{\s*if \(phase === "scanning" \|\| phase === "cleaning"\) return;/.test(
      cleanerSrc
    ),
    "Cleaner.svelte executeClean must guard phase === 'scanning' || phase === 'cleaning'"
  );

  // 6. Async concurrency simulations
  // A) Performance.svelte startup row toggle serialization (prevents lock clobber)
  let toggling = null;
  let startupState = { Discord: true, Spotify: true };
  let discordSawClearedEarly = false;
  async function simToggleStartup(name, delayMs) {
    if (toggling !== null) return false;
    toggling = name;
    try {
      await new Promise((r) => setTimeout(r, delayMs));
      if (name === "Discord" && toggling !== "Discord") {
        discordSawClearedEarly = true;
      }
      startupState = { ...startupState, [name]: !startupState[name] };
      return true;
    } finally {
      toggling = null;
    }
  }
  const [st1, st2] = await Promise.all([simToggleStartup("Discord", 25), simToggleStartup("Spotify", 5)]);
  assert.equal(st1, true);
  assert.equal(st2, false, "Sibling row toggle must be blocked while Discord toggle is in-flight");
  assert.equal(discordSawClearedEarly, false);
  assert.equal(toggling, null);
  assert.deepEqual(startupState, { Discord: false, Spotify: true });

  // B) Schedule.svelte autostartBusy & CloudProtection.svelte syncScheduleBusy prevent rapid click inversion
  let autostartBusy = false;
  let uiAutostart = false;
  let diskAutostart = false;
  async function simToggleAutostart(next, delayMs) {
    if (autostartBusy) return false;
    autostartBusy = true;
    try {
      await new Promise((r) => setTimeout(r, delayMs));
      diskAutostart = next;
      uiAutostart = next;
      return true;
    } finally {
      autostartBusy = false;
    }
  }
  const [as1, as2] = await Promise.all([simToggleAutostart(true, 25), simToggleAutostart(false, 5)]);
  assert.equal(as1, true);
  assert.equal(as2, false, "Overlapping autostart click must be blocked by autostartBusy");
  assert.equal(uiAutostart, true);
  assert.equal(diskAutostart, true);
  assert.equal(autostartBusy, false);

  let syncScheduleBusy = false;
  let uiSync = false;
  let diskSync = false;
  async function simToggleSync(next, delayMs) {
    if (syncScheduleBusy) return false;
    syncScheduleBusy = true;
    try {
      await new Promise((r) => setTimeout(r, delayMs));
      diskSync = next;
      uiSync = next;
      return true;
    } finally {
      syncScheduleBusy = false;
    }
  }
  const [sc1, sc2] = await Promise.all([simToggleSync(true, 25), simToggleSync(false, 5)]);
  assert.equal(sc1, true);
  assert.equal(sc2, false, "Overlapping schedule sync toggle must be blocked by syncScheduleBusy");
  assert.equal(uiSync, true);
  assert.equal(diskSync, true);
  assert.equal(syncScheduleBusy, false);

  // C) Apps.svelte openForceRemovePreview & executeForceRemove mutual exclusion
  let forcePreviewLoading = null;
  let forceRemoving = false;
  let batchRunning = false;
  let appsUninstallingId = null;
  let forcePreview = null;
  async function simOpenForcePreview(id, delayMs) {
    if (forcePreviewLoading !== null || forceRemoving || batchRunning || appsUninstallingId !== null) return false;
    forcePreviewLoading = id;
    try {
      await new Promise((r) => setTimeout(r, delayMs));
      forcePreview = { id };
      return true;
    } finally {
      forcePreviewLoading = null;
    }
  }
  async function simExecuteForceRemove() {
    if (!forcePreview || forceRemoving || batchRunning || appsUninstallingId !== null) return false;
    forceRemoving = true;
    try {
      await new Promise((r) => setTimeout(r, 15));
      forcePreview = null;
      return true;
    } finally {
      forceRemoving = false;
    }
  }
  const [fp1, fp2] = await Promise.all([simOpenForcePreview("App1", 25), simOpenForcePreview("App2", 5)]);
  assert.equal(fp1, true);
  assert.equal(fp2, false, "Concurrent Force Remove preview on App2 must be blocked while App1 is loading");
  assert.deepEqual(forcePreview, { id: "App1" });

  batchRunning = true;
  assert.equal(await simExecuteForceRemove(), false, "executeForceRemove must block while batchRunning is true");
  batchRunning = false;
  const [ef1, ef2] = await Promise.all([simExecuteForceRemove(), simExecuteForceRemove()]);
  assert.equal(ef1, true);
  assert.equal(ef2, false, "Duplicate executeForceRemove must be blocked while forceRemoving is true");
  assert.equal(forcePreview, null);

  // D) Cleaner.svelte pickCustomRuleFolder & executeClean guards
  let cleanerCustomBusy = false;
  async function simPickFolder(delayMs) {
    if (cleanerCustomBusy) return false;
    cleanerCustomBusy = true;
    try {
      await new Promise((r) => setTimeout(r, delayMs));
      return true;
    } finally {
      cleanerCustomBusy = false;
    }
  }
  const [pf1, pf2] = await Promise.all([simPickFolder(20), simPickFolder(5)]);
  assert.equal(pf1, true);
  assert.equal(pf2, false, "Concurrent pickCustomRuleFolder must be blocked while customRuleBusy is true");
  assert.equal(cleanerCustomBusy, false);

  let cleanerPhase = "scanning";
  let cleanCalls = 0;
  async function simExecuteClean() {
    if (cleanerPhase === "scanning" || cleanerPhase === "cleaning") return false;
    cleanerPhase = "cleaning";
    try {
      cleanCalls += 1;
      await new Promise((r) => setTimeout(r, 10));
      return true;
    } finally {
      cleanerPhase = "done";
    }
  }
  assert.equal(await simExecuteClean(), false, "executeClean must block while phase is scanning");
  cleanerPhase = "idle";
  const [ec1, ec2] = await Promise.all([simExecuteClean(), simExecuteClean()]);
  assert.equal(ec1, true);
  assert.equal(ec2, false, "Concurrent executeClean must block while phase is cleaning");
  assert.equal(cleanCalls, 1);
});

test("Tier-5 Round 12 (M4): Privacy checkSecurityHealth guard and cross-OS UI parity invariants", async () => {
  // 1. Privacy.svelte checkSecurityHealth re-entrancy guard & concurrency simulation
  const privacySrc = fs.readFileSync(path.join(APP_ROOT, "src/components/Privacy.svelte"), "utf8");
  const secHealthMatch = privacySrc.match(
    /async function checkSecurityHealth\(\)\s*\{[\s\S]*?finally\s*\{\s*securityLoading = false;\s*\}\s*\}/
  );
  assert.ok(secHealthMatch, "Privacy.svelte checkSecurityHealth with finally securityLoading cleanup must exist");
  assert.ok(
    /async function checkSecurityHealth\(\)\s*\{\s*if \(securityLoading\) return;/.test(secHealthMatch[0]),
    "checkSecurityHealth must guard if (securityLoading) return; at entry"
  );
  assert.ok(
    /disabled=\{securityLoading\}\s+onclick=\{checkSecurityHealth\}/.test(privacySrc),
    "Privacy.svelte Recheck button must disable while securityLoading is true"
  );

  let securityLoading = false;
  let secCalls = 0;
  async function simCheckSecurityHealth(delayMs) {
    if (securityLoading) return false;
    securityLoading = true;
    try {
      secCalls += 1;
      await new Promise((r) => setTimeout(r, delayMs));
      return true;
    } finally {
      securityLoading = false;
    }
  }
  const [sh1, sh2] = await Promise.all([simCheckSecurityHealth(20), simCheckSecurityHealth(5)]);
  assert.equal(sh1, true);
  assert.equal(sh2, false, "Concurrent checkSecurityHealth must block while securityLoading is true");
  assert.equal(secCalls, 1);
  assert.equal(securityLoading, false);

  // 2. Apps.svelte cross-OS visibility & Win32-only Force Remove gate
  const appsSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/Apps.svelte"), "utf8");
  assert.ok(
    appsSrc.includes('a.kind === "linux"') && appsSrc.includes('a.kind === "macos"'),
    "Apps.svelte unfiltered app list must retain linux and macos apps even when estimated_size === 0"
  );
  assert.ok(
    /\{#if !res\.ok && \(res\.id\.startsWith\("HKLM"\) \|\| res\.id\.startsWith\("HKCU"\)\)\}/.test(appsSrc),
    "Apps.svelte batch Force Remove Leftovers button must be restricted to Win32 HKLM/HKCU IDs"
  );
  assert.equal(
    appsSrc.includes('{!res.ok && !res.id.startsWith("UWP:")}'),
    false,
    "Apps.svelte must not offer Win32 Force Remove Leftovers for MACSYS:/FLATPAK:/SNAP:/DESK* IDs"
  );
  assert.ok(
    appsSrc.includes('app.kind === "macos"') && appsSrc.includes('app.kind === "linux"'),
    "Apps.svelte single uninstall status notice must handle macOS and Linux cleanly"
  );

  // 3. Performance.svelte OS-branched copy, macOS maintenance guards & Linux read-only startup guard
  const perfSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/Performance.svelte"), "utf8");
  assert.ok(perfSrc.includes("const isMacOs = $derived("), "Performance.svelte must derive isMacOs");
  assert.ok(perfSrc.includes("const isLinux = $derived("), "Performance.svelte must derive isLinux");
  assert.ok(perfSrc.includes("const isWindows = $derived("), "Performance.svelte must derive isWindows");
  assert.ok(
    /\{#if isMacOs\}[\s\S]*?\{:else if isLinux\}[\s\S]*?\{:else\}/.test(perfSrc),
    "Performance.svelte RAM honest note must branch across macOS, Linux, and Windows"
  );
  assert.ok(
    /\{#if isWindows\}[\s\S]*?Event ID 100[\s\S]*?\{:else if isMacOs\}[\s\S]*?LaunchAgents[\s\S]*?\{:else\}[\s\S]*?XDG Autostart/.test(
      perfSrc
    ),
    "Performance.svelte startup header telemetry note must branch by OS"
  );
  assert.ok(
    /\{#if isLinux\}[\s\S]*?Read-only[\s\S]*?\{:else\}[\s\S]*?toggleStartupApp\(s, e\)/.test(perfSrc),
    "Performance.svelte must render read-only status instead of broken startup toggles on Linux"
  );

  // 4. DiskSpaceMap.svelte separator normalization & Duplicates.svelte OS-neutral reveal tooltip
  const mapSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/DiskSpaceMap.svelte"), "utf8");
  assert.ok(
    mapSrc.includes('rootPath.includes("\\\\")'),
    "DiskSpaceMap.svelte fallback child path must normalize Windows vs POSIX path separator"
  );
  const dupSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/Duplicates.svelte"), "utf8");
  assert.equal(
    dupSrc.includes('title="Show artifact folder in Explorer"'),
    false,
    "Duplicates.svelte stale build reveal tooltip must be OS-neutral"
  );
});

test("Tier-5 M8 Gap 9 & Gap 5: ActivateModal .why-sub-card adapts for solo_annual/lifetime and UI preserves zero quarantine budget", () => {
  const modalSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/ActivateModal.svelte"), "utf8");
  const whySubMatch = modalSrc.match(/<div class="why-sub-card">[\s\S]*?<\/div>\s*\n\s*\{#if selectedPlan === "lifetime"\}/);
  assert.ok(whySubMatch, "ActivateModal.svelte .why-sub-card block must exist");
  const card = whySubMatch[0];

  assert.ok(
    card.includes('selectedPlan === "lifetime"') && card.includes('selectedPlan === "solo_annual"'),
    ".why-sub-card must branch on selectedPlan for lifetime and solo_annual"
  );
  assert.ok(
    /selectedPlan === "lifetime"[\s\S]*?One-Time License[\s\S]*?never renews/i.test(card),
    ".why-sub-card lifetime branch must show One-Time License copy instead of 'Why a Subscription?'"
  );
  assert.equal(
    /selectedPlan === "lifetime"[\s\S]*?Why a Subscription\?[\s\S]*?{:else if selectedPlan === "solo_annual"}/.test(card),
    false,
    ".why-sub-card lifetime branch must not display 'Why a Subscription?'"
  );
  assert.ok(
    /selectedPlan === "solo_annual"[\s\S]*?1[- ]Device/i.test(card),
    ".why-sub-card solo_annual branch must state 1-Device"
  );
  assert.equal(
    /selectedPlan === "solo_annual"[\s\S]*?5[- ]Device/i.test(card.split('{:else}')[0]),
    false,
    ".why-sub-card solo_annual branch must not claim 5-Device"
  );

  // Gap 5 UI parity: Account.svelte and Cleaner.svelte must not clobber 0 quarantine_budget_bytes as falsy
  const accountSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/Account.svelte"), "utf8");
  assert.equal(
    accountSrc.includes("preferences.quarantine_budget_bytes || QUARANTINE_DEFAULT_BUDGET_BYTES"),
    false,
    "Account.svelte must use ?? instead of || for quarantine_budget_bytes so 0 is preserved"
  );
  assert.ok(
    accountSrc.includes("quarantineBudgetBytes === 0") && accountSrc.includes("Disabled (OS Recycle Bin)"),
    "Account.svelte must display Disabled (OS Recycle Bin) when quarantineBudgetBytes === 0"
  );

  const cleanerSrc = fs.readFileSync(path.join(APP_ROOT, "src/components/Cleaner.svelte"), "utf8");
  assert.ok(
    cleanerSrc.includes("quarantineBudgetBytes === 0") && cleanerSrc.includes("qStatus.budget_bytes !== undefined"),
    "Cleaner.svelte must preserve 0 budget_bytes from preferences and getQuarantineStatus"
  );
});
