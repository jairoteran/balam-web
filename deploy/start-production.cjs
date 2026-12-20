// Validate before Next opens its listening socket. This uses our compiled
// instrumentation entry so the deployment and application share one validator.
process.env.NODE_ENV = "production";
async function start() {
  const { register } = require("./.next/server/instrumentation.js");
  await register();
  require("./server.js");
}
start().catch(error => {
  console.error(error instanceof Error ? error.message : "La configuración de producción no es válida.");
  process.exitCode = 1;
});
