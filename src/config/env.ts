import dotenv from "dotenv";
import type { AppConfig, AuthMode, Position3 } from "../types";
import { parseCoordinateTriplet, parseServerAddress } from "../utils/position";

dotenv.config({ quiet: true });

function readEnv(name: string): string | undefined {
  const raw = process.env[name];
  if (raw === undefined) return undefined;
  const trimmed = raw.trim();
  return trimmed === "" ? undefined : trimmed;
}

function parseBoolean(name: string, defaultValue: boolean): boolean {
  const raw = readEnv(name);
  if (raw === undefined) return defaultValue;
  const normalized = raw.toLowerCase();
  if (["1", "true", "yes", "on"].includes(normalized)) return true;
  if (["0", "false", "no", "off"].includes(normalized)) return false;
  throw new Error(`Invalid ${name}: expected true or false.`);
}

function parsePosition(name: string): Position3 | null {
  const raw = readEnv(name);
  if (raw === undefined) return null;
  const parsed = parseCoordinateTriplet(raw);
  if (!parsed) {
    throw new Error(`Invalid ${name}: expected "x,y,z", got "${raw}".`);
  }
  return {
    x: Math.floor(parsed.x),
    y: Math.floor(parsed.y),
    z: Math.floor(parsed.z),
  };
}

function parsePort(name: string): number | null {
  const raw = readEnv(name);
  if (raw === undefined) return null;
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid ${name}: expected a port number.`);
  }
  return port;
}

function parseServer(): { host: string; port: number } {
  const combined = readEnv("MINECRAFT_SERVER");
  if (combined) {
    const parsed = parseServerAddress(combined);
    if (parsed) return parsed;
    return { host: combined, port: 25565 };
  }
  const host = readEnv("MINECRAFT_HOST");
  if (!host) {
    throw new Error(
      "Missing server address. Set MINECRAFT_SERVER=host:port in your .env file.",
    );
  }
  return { host, port: parsePort("MINECRAFT_PORT") ?? 25565 };
}

function parseAuth(): AuthMode {
  const raw = (readEnv("MINECRAFT_AUTH") || "offline").toLowerCase();
  if (raw === "offline" || raw === "microsoft") return raw;
  throw new Error(`Invalid MINECRAFT_AUTH: expected offline or microsoft.`);
}

function parseCommandPrefix(): string {
  const prefix = (readEnv("COMMAND_PREFIX") || "bot").toLowerCase();
  if (/\s/.test(prefix)) {
    throw new Error("Invalid COMMAND_PREFIX: prefix cannot contain spaces.");
  }
  return prefix;
}

function parseList(name: string): string[] {
  const raw = readEnv(name);
  if (!raw) return [];
  return raw
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
}

function loadConfig(): AppConfig {
  const server = parseServer();

  return {
    host: server.host,
    port: server.port,
    username: readEnv("BOT_USERNAME") || "Assistant",
    auth: parseAuth(),
    version: readEnv("MINECRAFT_VERSION") || false,
    commandPrefix: parseCommandPrefix(),
    trustedPlayers: parseList("TRUSTED_PLAYERS"),
    depositPoint: parsePosition("DEPOSIT_POINT"),
    gearChestPosition: parsePosition("GEAR_CHEST_POSITION"),
    spawnBedPosition: parsePosition("SPAWN_BED_POSITION"),
    autoFarmOnStart: parseBoolean("AUTOFARM_ON_START", false),
    discordWebhookUrl: readEnv("DISCORD_WEBHOOK_URL") || "",
    healthPort: parsePort("HEALTH_PORT") ?? parsePort("PORT"),

    // Tuning defaults
    followDistance: 2,
    farmScanRadius: 96,
    farmScanMaxBlocks: 2048,
    farmBatchSize: 64,
    farmBatchSquareRadius: 6,
    farmCycleMaxMs: 4 * 60 * 1000,
    autoFarmIntervalMs: 1500,
    movementTimeoutMs: 20 * 1000,
    depositSearchRadius: 48,
    inventoryDepositThreshold: 18,
    inventoryDepositIntervalMs: 2 * 60 * 1000,
    inventoryDepositStackThreshold: 6,
    autoFarmRestartCycleLimit: 2,
    autoFarmPatrolRestartMs: 60 * 60 * 1000,
    patrolRestartMs: 60 * 60 * 1000,
    reserve: { wheat_seeds: 64, carrot: 64, potato: 64 },
    afkJumpIntervalMs: 20 * 1000,
    reconnectBaseDelayMs: 5000,
    reconnectMaxDelayMs: 60 * 1000,
  };
}

function loadConfigOrExit(): AppConfig {
  try {
    return loadConfig();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Configuration error: ${message}`);
    console.error("See .env.example for all available options.");
    process.exit(1);
  }
}

const config = loadConfigOrExit();

export default config;
