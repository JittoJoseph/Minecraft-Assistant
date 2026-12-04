import type { CommandHandler } from "../types";

const help: CommandHandler = {
  name: "help",
  match: (msg) => msg === "help",
  async execute(ctx) {
    const prefix = ctx.config.commandPrefix;
    ctx.bot.chat(
      `Prefix: '${prefix}'. Commands: follow me, come, afk, stop, farm, autofarm on|off, sleep, autosleep on|off, setspawnpoint, unloadinventory, listitems, discord players, help`,
    );
  },
};

export default help;
