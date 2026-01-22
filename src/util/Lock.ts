import { createDeferred } from "./deferred";

export class Lock {
  #deferred = createDeferred<void>();

  public lock = async () => {
    let deferred;

    do {
      deferred = this.#deferred;
      await deferred;
    } while (this.#deferred !== deferred); // raced -> spin lock

    // rearm
    this.#deferred = createDeferred<void>();
    // we now hold the lock -> return
  };

  public unlock = () => {
    this.#deferred.resolve();
  };

  constructor(locked?: boolean) {
    if (!locked) this.#deferred.resolve();
  }
}
