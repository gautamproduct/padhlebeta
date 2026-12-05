/**
 * Local-first workspace engine (mirrors Jellykit's zero-account local architecture):
 * - Magic-byte file detection (`sniffFiles`) on the first 512 bytes
 * - Cross-page file handoff via IndexedDB (`pb-workspace` -> `handoff`) so
 *   dropping a file on `/` opens the chosen `/tools/<slug>/` with the file loaded
 * - Recent tools & pinned favorites stored strictly in browser storage
 */

export type DetectedKind = 'pdf' | 'image' | 'unknown';

export type DetectedFileSummary = {
  kind: DetectedKind;
  label: string;
  totalBytes: number;
  count: number;
  names: string[];
};

const DB_NAME = 'pb-workspace';
const DB_VERSION = 1;
const HANDOFF_KEY = 'active-handoff';
const FAV_KEY = 'pb-favorites';
const RECENT_KEY = 'pb-recent-tools';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('handoff')) db.createObjectStore('handoff');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function readHead(file: File, len = 16): Promise<Uint8Array> {
  const buf = await file.slice(0, len).arrayBuffer();
  return new Uint8Array(buf);
}

export async function sniffSingleFile(file: File): Promise<DetectedKind> {
  try {
    const b = await readHead(file, 16);
    // %PDF-
    if (b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46) return 'pdf';
    // PNG: 89 50 4E 47
    if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image';
    // JPEG: FF D8 FF
    if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image';
    // GIF: 47 49 46 38
    if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38) return 'image';
    // BMP: 42 4D
    if (b[0] === 0x42 && b[1] === 0x4d) return 'image';
    // WebP: RIFF....WEBP
    if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45) return 'image';
  } catch {
    // Fall back to MIME / extension below
  }
  if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) return 'pdf';
  if (/^image\//.test(file.type) || /\.(jpe?g|png|webp|gif|bmp)$/i.test(file.name)) return 'image';
  return 'unknown';
}

export async function sniffFiles(files: File[]): Promise<DetectedFileSummary> {
  const kinds = await Promise.all(files.map(sniffSingleFile));
  const hasPdf = kinds.includes('pdf');
  const hasImage = kinds.includes('image');
  let kind: DetectedKind = 'unknown';
  let label = 'File detected';
  if (hasPdf && !hasImage) {
    kind = 'pdf';
    label = files.length > 1 ? `${files.length} PDFs detected` : 'PDF detected';
  } else if (hasImage && !hasPdf) {
    kind = 'image';
    label = files.length > 1 ? `${files.length} images detected` : 'Image detected';
  } else if (hasPdf && hasImage) {
    kind = 'pdf';
    label = `${files.length} files detected`;
  }
  return {
    kind,
    label,
    totalBytes: files.reduce((s, f) => s + f.size, 0),
    count: files.length,
    names: files.map((f) => f.name),
  };
}

export type HandoffPayload = {
  targetSlug: string;
  preset?: string;
  createdAt: number;
  files: { name: string; type: string; data: ArrayBuffer }[];
};

export async function setHandoff(targetSlug: string, files: File[], preset?: string): Promise<void> {
  const serialized = await Promise.all(
    files.map(async (f) => ({
      name: f.name,
      type: f.type || 'application/octet-stream',
      data: await f.arrayBuffer(),
    })),
  );
  const payload: HandoffPayload = {
    targetSlug,
    preset,
    createdAt: Date.now(),
    files: serialized,
  };
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction('handoff', 'readwrite');
    tx.objectStore('handoff').put(payload, HANDOFF_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export async function consumeHandoff(targetSlug: string): Promise<{ files: File[]; preset?: string } | null> {
  try {
    const db = await openDb();
    const payload = await new Promise<HandoffPayload | undefined>((resolve, reject) => {
      const tx = db.transaction('handoff', 'readonly');
      const req = tx.objectStore('handoff').get(HANDOFF_KEY);
      req.onsuccess = () => resolve(req.result as HandoffPayload | undefined);
      req.onerror = () => reject(req.error);
    });
    if (!payload || payload.targetSlug !== targetSlug || Date.now() - payload.createdAt > 120_000) {
      db.close();
      return null;
    }
    await new Promise<void>((resolve) => {
      const tx = db.transaction('handoff', 'readwrite');
      tx.objectStore('handoff').delete(HANDOFF_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
    db.close();
    const files = payload.files.map((f) => new File([f.data], f.name, { type: f.type }));
    return { files, preset: payload.preset };
  } catch {
    return null;
  }
}

export type RecentToolEntry = {
  slug: string;
  name: string;
  lastUsedAt: number;
  count: number;
};

export function getFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function isFavorite(slug: string): boolean {
  return getFavorites().includes(slug);
}

export function toggleFavorite(slug: string): boolean {
  const list = getFavorites();
  const idx = list.indexOf(slug);
  const next = idx >= 0 ? list.filter((s) => s !== slug) : [slug, ...list];
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify(next));
  } catch {}
  window.dispatchEvent(new CustomEvent('pb:workspace-change'));
  return idx < 0;
}

export function getRecentTools(): RecentToolEntry[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function recordRecentTool(slug: string, name: string): void {
  try {
    const list = getRecentTools();
    const existing = list.find((item) => item.slug === slug);
    const updated: RecentToolEntry = {
      slug,
      name,
      lastUsedAt: Date.now(),
      count: (existing?.count ?? 0) + 1,
    };
    const next = [updated, ...list.filter((item) => item.slug !== slug)].slice(0, 16);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('pb:workspace-change'));
  } catch {}
}

export function clearWorkspaceHistory(): void {
  try {
    localStorage.removeItem(RECENT_KEY);
    localStorage.removeItem(FAV_KEY);
    window.dispatchEvent(new CustomEvent('pb:workspace-change'));
  } catch {}
}
