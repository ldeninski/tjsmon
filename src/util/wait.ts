/* eslint-disable @typescript-eslint/no-explicit-any */
import { createDeferred, type IDeferred } from "./deferred";

export const WAITED = Symbol("wait::doneWaiting");
export type WaitResult = boolean | typeof WAITED;
export const wait = (() => {
  const waitMap = new WeakMap<Promise<WaitResult>, IDeferred<WaitResult>>();

  // ! This function should NOT be async
  // ? async functions wrap the returned promise in one more promise this makes it impossible to track and cancel the wait
  const waitProc = function (delayMs: number = 0) {
    const promise = new Promise<WaitResult>((resolve) =>
      setTimeout(() => {
        if (waitMap.has(finalPromise)) waitMap.delete(finalPromise);
        resolve(WAITED);
      }, delayMs)
    );
    const cancellationPromise = createDeferred<WaitResult>();

    const finalPromise = Promise.race([promise, cancellationPromise]);

    waitMap.set(finalPromise, cancellationPromise);

    return finalPromise;
  };

  waitProc.WAITED = WAITED;
  waitProc.cancel = (promise: Promise<any>) => {
    const cancellationPromise = waitMap.get(promise);

    if (cancellationPromise) {
      cancellationPromise.resolve(false);
      waitMap.delete(promise);
    }
  };
  waitProc.waiting = (promise: Promise<any>) => waitMap.has(promise);

  return waitProc;
})();
