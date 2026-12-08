/**
 * fileStorage.js
 *
 * Device storage for research logs: the app's private documents directory
 * (persists across app restarts; removed only if the app is uninstalled).
 * Implements the storage interface used by researchLog.js.
 *
 * Writes are synchronous appends so that events are on disk, in order,
 * before the next one is logged.
 */

import { Directory, File, Paths } from 'expo-file-system';

export const RESEARCH_DIR_NAME = 'haptigraph-research';

export function createFileStorage(dirName = RESEARCH_DIR_NAME) {
  const dir = new Directory(Paths.document, dirName);
  const ensureDir = () => { if (!dir.exists) dir.create(); };
  const fileFor = (name) => {
    if (!/^[A-Za-z0-9_.-]+$/.test(name)) throw new Error(`Unsafe file name: ${name}`);
    return new File(dir, name);
  };

  return {
    async append(name, text) {
      ensureDir();
      const f = fileFor(name);
      if (!f.exists) f.create();
      f.writeSync(text, { append: true });
    },
    async write(name, text) {
      ensureDir();
      const f = fileFor(name);
      if (!f.exists) f.create();
      f.writeSync(text);
    },
    async read(name) {
      const f = fileFor(name);
      return f.exists ? f.textSync() : null;
    },
    async list() {
      if (!dir.exists) return [];
      return dir.list().filter((e) => e instanceof File).map((f) => f.name);
    },
    async remove(name) {
      const f = fileFor(name);
      if (f.exists) f.delete();
    },
    uriFor(name) {
      return fileFor(name).uri;
    },
  };
}
