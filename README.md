<div align="center">

# Minecraft Assistant

**A self-hosted companion bot that farms, follows, guards and sleeps on command.**

Point it at your server, give it a chest and a field, and it keeps your crops harvested while you're off building.

[![CI](https://github.com/JittoJoseph/Minecraft-Assistant/actions/workflows/ci.yml/badge.svg)](https://github.com/JittoJoseph/Minecraft-Assistant/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D22-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Mineflayer](https://img.shields.io/badge/built%20on-Mineflayer-62B47A)](https://github.com/PrismarineJS/mineflayer)

[Quick start](#quick-start) · [Commands](#commands) · [Configuration](#configuration) · [Deployment](#deployment) · [How it works](#how-it-works)

</div>

---

## Features

- **Hands-free farming.** Harvests mature wheat, carrots and potatoes, replants the same crop in the same spot, and picks up the drops.
- **Storage that sorts itself out.** Unloads into nearby chests and barrels (double chests included) and keeps a stack of seeds for replanting.
- **Follows and comes when called.** Pathfinds to you or trails behind you, without trampling farmland.
- **Fights back.** Ignores everything until a hostile mob hurts it, then grabs its best weapon, deals with the attacker and goes back to what it was doing.
- **Keeps itself geared and fed.** Restocks a sword, armor and shield from a gear chest, equips the best it has, and eats on its own (never rotten flesh).
- **Sleeps through the night.** Walks to its bed when it gets dark, then picks up where it left off.
- **Stays online.** Reconnects with backoff after kicks or restarts and resumes autofarm if it was running. A watchdog resets it if it gets stuck.
- **Discord notifications.** Optional webhook posts when players join or leave.

## Quick start

**Requirements:** Node.js 22 or newer, and a Java Edition server the bot can join.

```bash
git clone https://github.com/JittoJoseph/Minecraft-Assistant.git
cd Minecraft-Assistant
npm install
cp .env.example .env
```

Set your server address in `.env`:

```ini
MINECRAFT_SERVER=play.example.com:25565
BOT_USERNAME=Assistant
```

Then build and run:

```bash
npm run build
npm start
```

When the bot joins, type this in chat:

```
bot help
```

> [!NOTE]
> With `MINECRAFT_AUTH=offline` the bot can only join servers with `online-mode=false`. For premium servers, set `MINECRAFT_AUTH=microsoft` and sign in with the device code printed on first launch. Use a separate account for the bot.

## Commands

Every command starts with the prefix (default `bot`), so the bot ignores normal chat.

| Command | What it does |
| --- | --- |
| `bot follow me` | Follows you around |
| `bot come` | Walks to where you're standing |
| `bot afk` | Stays at your position and moves now and then so the server doesn't kick it as idle |
| `bot stop` | Cancels the current task and goes back to idling |
| `bot farm` | Runs one harvest and replant pass |
| `bot autofarm on` / `off` | Farms continuously and deposits as the inventory fills |
| `bot sleep` | Goes to its bed and sleeps |
| `bot autosleep on` / `off` | Sleeps by itself every night |
| `bot setspawnpoint` | Stand on a bed and run this to make it the bot's bed |
| `bot unloadinventory` | Dumps its inventory into storage now |
| `bot listitems` | Lists what it's carrying |
| `bot discord players` | Posts the online player list to Discord |
| `bot help` | Shows the command list in chat |

With nothing to do, the bot wanders within a few blocks of where it stopped.

## Configuration

All settings go in `.env`. Only `MINECRAFT_SERVER` is required.

| Variable | Default | Description |
| --- | --- | --- |
| `MINECRAFT_SERVER` | **required** | Server address as `host:port`. The port defaults to `25565` |
| `BOT_USERNAME` | `Assistant` | The bot's in-game name |
| `MINECRAFT_AUTH` | `offline` | `offline` or `microsoft` |
| `MINECRAFT_VERSION` | auto | Pin a protocol version such as `1.21.4` |
| `COMMAND_PREFIX` | `bot` | Word that has to start every command |
| `TRUSTED_PLAYERS` | *(anyone)* | Comma-separated players allowed to give commands |
| `DEPOSIT_POINT` | *(disabled)* | `x,y,z` of your storage area. Containers within 48 blocks are used |
| `GEAR_CHEST_POSITION` | *(disabled)* | `x,y,z` of a chest holding weapons and armor for the bot |
| `SPAWN_BED_POSITION` | *(none)* | `x,y,z` of the bot's bed. You can also set it in-game |
| `AUTOFARM_ON_START` | `false` | Start autofarm as soon as the bot joins |
| `DISCORD_WEBHOOK_URL` | *(disabled)* | Webhook for join and leave notifications |
| `HEALTH_PORT` | *(disabled)* | Serve an HTTP `200 ok` on this port for health checks |
| `LOG_LEVEL` | `info` | `debug`, `info`, `warn` or `error` |

> [!TIP]
> On a public server, set `TRUSTED_PLAYERS`. Otherwise anyone can tell your bot what to do.

## Deployment

### Docker

```bash
docker build -t minecraft-assistant .
docker run -d --name assistant --env-file .env --restart unless-stopped minecraft-assistant
```

### PM2

```bash
npm run build
pm2 start dist/index.js --name minecraft-assistant
```

### Hosting platforms

Some platforms (Render, Railway, Fly.io and others) expect the process to listen on a port. The bot uses `PORT` when the platform sets it, or you can set `HEALTH_PORT` yourself.

## How it works

The bot runs a small state machine with one active mode at a time: patrolling, following, AFK, farming, sleeping or combat. When combat or sleep interrupts something, the bot saves what it was doing and goes back to it afterwards.

```
src/
├── bot/          Connection, plugin loading, reconnects, event wiring
├── commands/     One file per chat command
├── farming/      Crop scanning, replanting, storage and deposits
├── services/     Movement, follow, AFK, patrol, combat, gear, sleep, Discord
├── config/       Environment parsing and validation
└── index.ts      Entry point
```

To add a command, create a file in `src/commands/` that exports a `CommandHandler`, then register it in `src/commands/index.ts`.

Built on [Mineflayer](https://github.com/PrismarineJS/mineflayer), with [mineflayer-pathfinder](https://github.com/PrismarineJS/mineflayer-pathfinder) and [mineflayer-auto-eat](https://github.com/link-discord/mineflayer-auto-eat).

## Development

```bash
npm run dev        # run from source with tsx
npm run typecheck  # type-check without emitting
npm run build      # compile to dist/
```

To test locally, run a vanilla server with `online-mode=false` and point `MINECRAFT_SERVER` at `localhost:25565`.

## Contributing

Issues and pull requests are welcome. If you're planning a larger change, open an issue first so we can agree on the approach.

## License

[MIT](LICENSE) © Jitto Joseph
