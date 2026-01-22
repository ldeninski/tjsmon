export abstract class Callable extends Function {
  constructor() {
    super();
    return new Proxy(this, {
      apply: (target, thisArg, args) => target._call(...args),
    });
  }

  protected abstract _call(...args: any[]): any;
}

export interface Callable {
  (...args: any): any;
}
