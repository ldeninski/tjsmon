import { createDeferred } from "./deferred";
import { l } from "./log";

const CLOSED = Symbol("IterablePipe::CLOSED");
const asd = new Promise(() => {});

export class IterablePipe<T> implements AsyncIterableIterator<T> {
  #value = createDeferred<T, typeof CLOSED>();
  #reArm = () => (this.#value = createDeferred<T, typeof CLOSED>());
  [Symbol.asyncIterator](): AsyncIterableIterator<T> {
    return this;
  }
  async next(): Promise<IteratorResult<T, any>> {
    DBG: l("IterablePipe::next");
    try {
      DBG: l("pre await this.#value");
      const value = await this.#value;
      DBG: l("post await this.#value");
      this.#reArm();

      DBG: l("IterablePipe::next -> return");
      return {
        value,
      };
    } catch (e) {
      if (e === CLOSED) {
        DBG: l("IterablePipe::next -> return CLOSED");
        return {
          done: true,
          value: undefined,
        };
      }
    } finally {
      DBG: console.trace();
    }

    DBG: l("IterablePipe::next -> END");
  }

  public push = (v: T) => {
    DBG: l("IterablePipe::push");
    return this.#value.resolve(v);
  };
  public close = () => {
    DBG: console.trace();
    return this.#value.reject(CLOSED);
  };

  return?(value?: any): Promise<IteratorResult<T, any>> {
    DBG: l("IterablePipe::return");
    throw new Error("Method not implemented.");
  }
  throw?(e?: any): Promise<IteratorResult<T, any>> {
    DBG: l("IterablePipe::throw");
    throw new Error("Method not implemented.");
  }
}
