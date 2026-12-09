import { fileURLToPath } from "node:url";

import openapiGlue from "@platformatic/fastify-openapi-glue";
import Fastify from "fastify";

import { registerApiErrorHandler } from "./errors.js";
import type { RouteHandlers } from "./generated/fastify.gen.js";
import { createMeetingsStore } from "./meetings.js";
import { createMeetingTypesStore } from "./meetingTypes.js";
import { isDateInBookingWindow, isDateString, listFreeSlots } from "./slots.js";

const specification = fileURLToPath(
  new URL("../../../packages/contract/openapi/openapi.yaml", import.meta.url),
);

export type BuildAppOptions = {
  logger?: boolean;
  now?: () => Date;
};

export function buildApp(options: BuildAppOptions = {}) {
  const app = Fastify({ logger: options.logger ?? false });
  const meetingTypes = createMeetingTypesStore();
  const meetings = createMeetingsStore();
  const now = options.now ?? (() => new Date());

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
    listMeetingTypeSlots(request, reply) {
      const { id } = request.params;
      const { date } = request.query;

      if (!isDateString(date)) {
        reply.code(400).send({
          code: "validation_error",
          message: "Проверьте правильность заполнения полей.",
          fieldErrors: [{ field: "date", message: "Укажите дату в формате ГГГГ-ММ-ДД." }],
        });
        return;
      }

      const currentNow = now();
      if (!isDateInBookingWindow(date, currentNow)) {
        reply.code(400).send({
          code: "validation_error",
          message: "Проверьте правильность заполнения полей.",
          fieldErrors: [
            { field: "date", message: "Дата должна быть в пределах 14 календарных дней." },
          ],
        });
        return;
      }

      const meetingType = meetingTypes.getById(id);
      if (!meetingType) {
        reply.code(404).send({
          code: "not_found",
          message: "Тип встречи не найден.",
        });
        return;
      }

      reply.code(200).send(
        listFreeSlots({
          meetingType,
          date,
          now: currentNow,
          meetings: meetings.list(),
        }),
      );
    },
  };

  app.register(openapiGlue, {
    specification,
    serviceHandlers,
  });

  return app;
}
