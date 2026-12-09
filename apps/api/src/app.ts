import { fileURLToPath } from "node:url";

import openapiGlue from "@platformatic/fastify-openapi-glue";
import Fastify from "fastify";

import { registerApiErrorHandler } from "./errors.js";
import type { RouteHandlers } from "./generated/fastify.gen.js";
import { createMeetingTypesStore } from "./meetingTypes.js";

const specification = fileURLToPath(
  new URL("../../../packages/contract/openapi/openapi.yaml", import.meta.url),
);

export function buildApp(options: { logger?: boolean } = {}) {
  const app = Fastify({ logger: options.logger ?? false });
  const meetingTypes = createMeetingTypesStore();

  registerApiErrorHandler(app);

  const serviceHandlers: RouteHandlers = {
    getHealth(_request, reply) {
      reply.code(200).send({
        status: "ok",
        service: "call-calendar-api",
      });
    },
    listMeetingTypes(_request, reply) {
      reply.code(200).send(meetingTypes.list());
    },
    createMeetingType(request, reply) {
      reply.code(201).send(meetingTypes.create(request.body));
    },
  };

  app.register(openapiGlue, {
    specification,
    serviceHandlers,
  });

  return app;
}
