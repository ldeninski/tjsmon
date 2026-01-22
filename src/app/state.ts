import getopts, { type ParsedOptions } from "tjs:getopts";
import { BaseApplication } from "./Application";
import { l } from "../util/log";
import { IterablePipe } from "../util/IterablePipe";
import { watch, CompatWatcher } from "tjs-node-compat/fs";

export class Application extends BaseApplication {
  static #instance: Application | undefined = undefined;
  public static getInstance = () => (this.#instance ??= new Application());

  public override get opts() {
    return (this._opts ??= getopts(tjs.args.slice(3), {
      stopEarly: false,
      boolean: ["exitcrash", "help"],
      alias: {
        delay: "d",
      },
      string: ["signal", "cwd", "delay"],
      default: {
        signal: "SIGTERM" satisfies tjs.Signal,
        cwd: tjs.cwd,
        delay: "1",
      },
    }));
  }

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

  public optsValidate = () => {
    if (this.opts.help || this.opts._.length < 1) {
      this.printHelp(this.opts._.length < 1 ? 1 : 0);
    }
  };

  #file: string | undefined;
  public get file() {
    return (this.#file ??= this.getRequiredArg());
  }

  #terminated: boolean = false;
  #process: tjs.Process | undefined;
  #changesStream = new IterablePipe<string>();
  #watch: CompatWatcher | undefined;

  public override run = async (): Promise<void> => {
    tjs.addSignalListener("SIGTERM", this.terminate);
    tjs.addSignalListener("SIGINT", this.terminate);

    DBG: l(`watching "${this.file}"`);

    this.#watch = watch(
      this.file,
      (event: "change" | "rename", filename: string): void => {
        this.#changesStream.push(event);
      }
    );

    this.runSVC();

    this.waitForStatus();
    this.monitorChanges();
  };

  private waitForStatus = async () => {
    const status = await this.#process.wait();

    if (this.#terminated) return;
    if (status.term_signal === null) {
      // the processes exited by itself
      DBG: l(`the processes exited by itself`);
      DBG: l(status);
      if (status.exit_status !== 0 && this.opts.exitcrash) {
        this.terminate(status.exit_status);
      }
    }

    DBG: l(`waitForStatus end`);
  };

  private monitorChanges = async () => {
    try {
      for await (const change of this.#changesStream) {
        if (this.#terminated) return;
        if (change === "change") {
          this.killSVC();
          this.runSVC();
          this.waitForStatus();
        }
      }

      DBG: l(`monitorChanges end`);
    } catch {
      DBG: l(`changesStream closed exiting`);
      DBG: console.trace();
      this.exit(0);
    }
  };

  private terminate = (exitStatus: number = 0) => {
    DBG: l("terminate");
    this.#terminated = true;
    this.#changesStream.close();
    this.killSVC();
    this.exit(0);
  };

  private killSVC = () => {
    DBG: l(`killing process with ${this.opts.signal ?? "SIGTERM"}`);
    if (this.#process) {
      this.#process.kill(this.opts.signal ?? "SIGTERM");
      this.#process = undefined;
    }
  };

  private runSVC = () => {
    DBG: l("runSVC");
    this.#process = tjs.spawn([tjs.exePath, "run", this.file], {
      cwd: this.opts.cwd ?? tjs.cwd,
    });
  };
}
