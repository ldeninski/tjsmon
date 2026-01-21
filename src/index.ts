import { fileExists } from "./util/exists";
import { Application } from "./app/state";

const main = async () => {
  const app = Application.getInstance();

  app.optsValidate();

  const file = app.getRequiredArg();

  app.assertOrHelp(await fileExists(file), `${file} not found`);

  await app.run();
};

await main();
