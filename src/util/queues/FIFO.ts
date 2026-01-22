import { Callable } from "../Callable";
import { createDeferred } from "../deferred";
import { Lock } from "../Lock";

export interface FIFOOptions {
  /**
   * stores only the first arg to the push methiod instead of the whole args array
   */
  unwrap?: boolean;
}

export class FIFO<T> extends Callable implements AsyncIterableIterator<T> {
  #queue: T[] = [];
  #lock = new Lock(true); // start with a locked lock

  public size = () => {
    return this.#queue.length;
  };

  protected _call = (...args: any) => {
    if (this.#queue.length + 1 > this.maxLen) throw new Error("FIFO overflow");
    if (this.options.unwrap) {
      this.#queue.push(args[0]);
    } else {
      this.#queue.push(args);
    }

    this.#lock.unlock();
  };
  public next = async (): Promise<IteratorResult<T, any>> => {
    try {
      await this.#lock.lock();
      // take an item from the queue
      const item = this.#queue.shift();

      return {
        value: item,
        done: false,
      };
    } finally {
      if (this.#queue.length > 0) this.#lock.unlock();
    }
  };
  public return = async (value?: any): Promise<IteratorResult<T, any>> => {
    return {
      done: true,
      value,
    };
  };

  public constructor(
    public readonly maxLen: number = Number.MAX_SAFE_INTEGER,
    public readonly options: FIFOOptions = {}
  ) {
    super();
  }
  [Symbol.asyncIterator](): AsyncIterableIterator<T> {
    return this;
  }
}
