/// <reference path="./watch.d.ts" />

import { isTjs } from "./isTjs.js";

const createWatcher = isTjs
  ? (path, cb) =>
      tjs.watch(path, (fileName, eventType) => cb(eventType, fileName))
  : (await import("node:fs")).watch;

// used by tjs to avoid GCing the watcher
const _refs = new Set();

export const watch = (path, cb) => {
  const watcher = createWatcher(path, cb);

  if (isTjs) {
    // tjs -> save the ref to avoid gc
    _refs.add(watcher);

    return {
      close() {
        watcher.close();
        _refs.delete(watcher);
      },

      path,
    };
  } else {
    // v8 - nothing to do here
  }
};
