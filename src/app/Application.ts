import getopts, { type ParsedOptions } from "tjs:getopts";
import { l } from "../util/log";

export abstract class BaseApplication {
  protected constructor() {}

  public exit = (code: number = 0) => {
    DBG: l(tjs.cwd);

    tjs.exit(code);
  };

  public fatal = (error: Error) => {
    console.error(error);
    tjs.exit(1);
  };

  public assertOrHelp = <T>(exp: T, help?: string): NonNullable<T> => {
    if (exp instanceof Promise)
      this.fatal(new Error(`assertOrHelp called with unresolved Priomise`));
    if (!exp) {
      DBG: l(`failed assertOrHelp(${exp}, ${help})`);
      if (help) {
        console.log(help);
        this.exit(1);
      }
      this.printHelp(1);
    }

    return exp!;
  };

  public getRequiredArg = (index: number = 0) => {
    return this.assertOrHelp(
      this.opts._[index],
      "required argument is missing"
    );
  };

  public _opts: ParsedOptions;
  public get opts(): ParsedOptions {
    return (this._opts ??= getopts(tjs.args.slice(), {
      stopEarly: false,
    }));
  }

  public abstract run: () => Promise<void>;
  public abstract printHelp: (statusCode?: number) => void;
  public abstract optsValidate: () => void;
}
