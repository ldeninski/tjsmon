import { fileExists } from "./util/exists";
import { Application } from "./app/state";

const main = async () => {
  const app = Application.getInstance();

  app.optsValidate();

  const file = app.getRequiredArg();

  app.assertOrHelp(await fileExists(file), `${file} not found`);

  tjs.watch(file, (filename: string, event: "change" | "rename"): void => {
    console.log(event);
  });

  tjs.spawn([tjs.exePath, "run", file], {
    cwd: app.opts.cwd ?? tjs.cwd,
  });
};

await main();
