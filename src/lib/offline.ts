"use client";

export const LS_PREFIX = "merlin:";
export const THEME_KEY = "merlin:theme";
export const LEGACY_THEME_KEY = "pandu:theme";
const LEGACY_LS_PREFIX = "pandu:";

export function lsGet<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw == null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function lsSet(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full / disabled — ignore
  }
}

export function lsRemove(key: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

/** Removes every `merlin:*` (and legacy `pandu:*`) key except the theme preference. */
export function clearPrivateLocalStorage() {
  if (typeof window === "undefined") return;
  try {
    const keys: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (!k) continue;
      const owned = k.startsWith(LS_PREFIX) || k.startsWith(LEGACY_LS_PREFIX);
      if (owned && k !== THEME_KEY && k !== LEGACY_THEME_KEY) keys.push(k);
    }
    keys.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // ignore
  }
}

// ---------------------------------------------------------------------------
// Offline materials (IndexedDB)
// ---------------------------------------------------------------------------
const DB_NAME = "merlin-offline";
const LEGACY_DB_NAME = "pandu-offline";
const LEGACY_MIGRATED_FLAG = "merlin:offline-migrated";
const STORE = "materials";

export interface OfflineMaterial {
  slug: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  tags: string[];
  source_url?: string | null;
  savedAt: string;
}

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB tidak tersedia"));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: "slug" });
    };
    req.onsuccess = async () => {
      const db = req.result;
      // Another tab wants to delete the DB: close our connection so it isn't blocked.
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      await migrateLegacyOffline(db);
      resolve(db);
    };
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

/** Copies saved offline materials from the legacy `pandu-offline` DB once, then removes it. */
async function migrateLegacyOffline(db: IDBDatabase) {
  try {
    if (window.localStorage.getItem(LEGACY_MIGRATED_FLAG) === "1") return;
    const dbs = typeof indexedDB.databases === "function" ? await indexedDB.databases() : [];
    if (dbs.some((d) => d.name === LEGACY_DB_NAME)) {
      const legacy = await new Promise<IDBDatabase | null>((resolve) => {
        const req = indexedDB.open(LEGACY_DB_NAME);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
        req.onblocked = () => resolve(null);
      });
      if (legacy && legacy.objectStoreNames.contains(STORE)) {
        const rows = await new Promise<OfflineMaterial[]>((resolve) => {
          try {
            const r = legacy.transaction(STORE, "readonly").objectStore(STORE).getAll();
            r.onsuccess = () => resolve(r.result as OfflineMaterial[]);
            r.onerror = () => resolve([]);
          } catch {
            resolve([]);
          }
        });
        if (rows.length) {
          await new Promise<void>((resolve) => {
            const t = db.transaction(STORE, "readwrite");
            const store = t.objectStore(STORE);
            rows.forEach((row) => store.put(row));
            t.oncomplete = () => resolve();
            t.onerror = () => resolve();
            t.onabort = () => resolve();
          });
        }
        legacy.close();
        indexedDB.deleteDatabase(LEGACY_DB_NAME);
      }
    }
    window.localStorage.setItem(LEGACY_MIGRATED_FLAG, "1");
  } catch {
    // ignore migration failures
  }
}

function tx<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const t = db.transaction(STORE, mode);
        const req = fn(t.objectStore(STORE));
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      }),
  );
}

export async function putOfflineMaterial(m: OfflineMaterial) {
  await tx("readwrite", (s) => s.put(m));
}

export async function removeOfflineMaterial(slug: string) {
  await tx("readwrite", (s) => s.delete(slug));
}

export async function getOfflineMaterial(slug: string): Promise<OfflineMaterial | undefined> {
  try {
    return await tx<OfflineMaterial | undefined>("readonly", (s) => s.get(slug));
  } catch {
    return undefined;
  }
}

export async function listOfflineMaterials(): Promise<OfflineMaterial[]> {
  try {
    const all = await tx<OfflineMaterial[]>("readonly", (s) => s.getAll());
    return all.sort((a, b) => b.savedAt.localeCompare(a.savedAt));
  } catch {
    return [];
  }
}

export async function closeOfflineDb() {
  if (!dbPromise) return;
  try {
    const db = await dbPromise;
    db.close();
  } catch {
    // ignore
  }
  dbPromise = null;
}

export async function deleteOfflineDb(): Promise<void> {
  await closeOfflineDb();
  if (typeof indexedDB === "undefined") return;
  await new Promise<void>((resolve) => {
    const req = indexedDB.deleteDatabase(DB_NAME);
    req.onsuccess = () => resolve();
    req.onerror = () => resolve();
    req.onblocked = () => resolve();
  });
}

// ---------------------------------------------------------------------------
// Multi-tab auth signal
// ---------------------------------------------------------------------------
export const AUTH_CHANNEL = "merlin:auth";

export function broadcastLogout() {
  if (typeof BroadcastChannel === "undefined") return;
  try {
    const ch = new BroadcastChannel(AUTH_CHANNEL);
    ch.postMessage({ type: "logout", at: Date.now() });
    ch.close();
  } catch {
    // ignore
  }
}

/** Wipes all local personal data. Keeps static asset caches and `/offline`. */
export async function purgeLocalPersonalData() {
  clearPrivateLocalStorage();
  await deleteOfflineDb();
}
