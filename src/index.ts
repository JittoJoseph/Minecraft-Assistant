import { createAssistantBot } from "./bot/createAssistantBot";
import config from "./config/env";
import { startHealthServer } from "./services/healthServer";
import logger from "./utils/logger";

process.on("uncaughtException", (error: Error) => {
  logger.error("Uncaught exception.", error.stack || error.message);
});

process.on("unhandledRejection", (error: unknown) => {
  const text = error instanceof Error ? error.stack || error.message : String(error);
  logger.error("Unhandled rejection.", text);
});

const healthServer = config.healthPort ? startHealthServer(config.healthPort) : null;
const assistant = createAssistantBot();

function shutdown(signal: string): void {
  logger.info(`Received ${signal}, shutting down.`);
  assistant.shutdown();
  healthServer?.close();
  setTimeout(() => process.exit(0), 500).unref();
}

process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));
