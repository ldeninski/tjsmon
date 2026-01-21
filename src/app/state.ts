import getopts, { type ParsedOptions } from "tjs:getopts";

export const opts = getopts(tjs.args.slice(3), {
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
});

export class Application {
  static #instance: Application | undefined = undefined;
  public static getInstance = () => (this.#instance ??= new Application());
  private constructor() {}

  public DEBUG = false;

  public exit = (code: number = 0) => {
    if (this.DEBUG) {
      // console.log(JSON.stringify(tjs.system, undefined, 2));
      console.log(tjs.cwd);
    }

    tjs.exit(code);
  };

  public fatal = (error: Error) => {
    console.error(error);
    tjs.exit(1);
  };

  public printHelp = (statusCode?: number) => {
    console.log(`Usage: tjsmon [options] <file.js> -- [file_args]

Options:
-d, --delay <delay>   debounce execution on change for <delay> seconds
--exitcrash           exit on script crash instead of waiting and restarting
--signal <signal>     use <signal> NUMBER to stop child. degaults to 15 - SIGTERM
--cwd <dir>           start in <cwd> directory`);
    if (statusCode !== undefined) {
      this.exit(statusCode);
    }
  };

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

  public optsValidate = () => {
    if (opts.help || opts._.length < 1) {
      this.printHelp(opts._.length < 1 ? 1 : 0);
    }
  };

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
