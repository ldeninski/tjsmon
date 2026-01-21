import getopts, { type ParsedOptions } from "tjs:getopts";

export abstract class BaseApplication {
  protected constructor() {}

  public DEBUG = false;

  public exit = (code: number = 0) => {
    if (this.DEBUG) {
      console.log(tjs.cwd);
    }

    tjs.exit(code);
  };

  public fatal = (error: Error) => {
    console.error(error);
    tjs.exit(1);
  };

  public abstract printHelp: (statusCode?: number) => void;

  public assertOrHelp = <T>(exp: T, help?: string): NonNullable<T> => {
    if (exp instanceof Promise)
      this.fatal(new Error(`assertOrHelp called with unresolved Priomise`));
    if (!exp) {
      if (this.DEBUG) console.log(`failed assertOrHelp(${exp}, ${help})`);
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

  public abstract optsValidate: () => void;

  public _opts: ParsedOptions;
  public get opts() {
    return (this._opts ??= getopts(tjs.args.slice(3), {
      stopEarly: false,
      boolean: ["exitcrash", "help"],
      alias: {
        delay: "d",
      },
      string: ["signal", "cwd", "delay"],
      default: {
        signal: "15",
        cwd: tjs.cwd,
        delay: "1",
      },
    }));
  }
}
