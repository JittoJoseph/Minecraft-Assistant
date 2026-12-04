import type { Logger } from "../types";

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 } as const;
type Level = keyof typeof LEVELS;

function resolveThreshold(): number {
  const raw = (process.env.LOG_LEVEL || "info").trim().toLowerCase();
  return raw in LEVELS ? LEVELS[raw as Level] : LEVELS.info;
}

const threshold = resolveThreshold();

function log(level: Level, message: string, data?: unknown): void {
  if (LEVELS[level] < threshold) return;
  const line = `[${new Date().toISOString()}] [${level.toUpperCase()}] ${message}`;
  const write = level === "error" ? console.error : console.log;
  if (data === undefined) write(line);
  else write(line, data);
}

const logger: Logger = {
  debug: (message, data) => log("debug", message, data),
  info: (message, data) => log("info", message, data),
  warn: (message, data) => log("warn", message, data),
  error: (message, data) => log("error", message, data),
};

export default logger;
