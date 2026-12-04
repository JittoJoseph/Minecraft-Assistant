import http from "node:http";
import logger from "../utils/logger";

/**
 * Minimal HTTP endpoint that returns 200 OK. Useful for container health
 * checks and for hosting platforms that require a bound port.
 */
export function startHealthServer(port: number): http.Server {
  const server = http.createServer((_req, res) => {
    res.writeHead(200, { "content-type": "text/plain; charset=utf-8" });
    res.end("ok");
  });

  server.on("error", (error) => {
    logger.error(`Health server failed on port ${port}.`, error.message);
  });
  server.listen(port, "0.0.0.0", () => {
    logger.info(`Health server listening on port ${port}.`);
  });
  return server;
}
