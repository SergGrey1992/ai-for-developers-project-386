import { randomUUID } from "node:crypto";

import type { CreateMeetingTypeRequest, MeetingType } from "./generated/types.gen.js";

export type MeetingTypesStore = {
  list: () => MeetingType[];
  create: (input: CreateMeetingTypeRequest) => MeetingType;
};

export function createMeetingTypesStore(): MeetingTypesStore {
  const meetingTypes: MeetingType[] = [];

  return {
    list() {
      return [...meetingTypes];
    },
    create(input) {
      const meetingType: MeetingType = {
        id: randomUUID(),
        name: input.name,
        description: input.description,
        durationMinutes: input.durationMinutes,
      };

      meetingTypes.unshift(meetingType);
      return meetingType;
    },
  };
}
