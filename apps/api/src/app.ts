import { fileURLToPath } from "node:url";

import openapiGlue from "@platformatic/fastify-openapi-glue";
import Fastify from "fastify";

import type { RouteHandlers } from "./generated/fastify.gen.js";

const specification = fileURLToPath(
  new URL("../../../packages/contract/openapi/openapi.yaml", import.meta.url),
);

const serviceHandlers: RouteHandlers = {
  getHealth(_request, reply) {
    reply.code(200).send({
      status: "ok",
      service: "call-calendar-api",
    });
  },
};

export function buildApp(options: { logger?: boolean } = {}) {
  const app = Fastify({ logger: options.logger ?? false });

  app.register(openapiGlue, {
    specification,
    serviceHandlers,
  });

  return app;
}
