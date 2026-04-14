import { loadEnvConfig } from "@next/env";

import { syncContentCatalog } from "../src/lib/db/engagement";

loadEnvConfig(process.cwd());

async function main() {
  await syncContentCatalog();
  console.log("Content metadata synchronized.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
