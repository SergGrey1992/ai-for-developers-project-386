import {
  client,
  listMeetingTypeSlots,
  listMeetingTypes,
  type MeetingType,
  type Slot,
} from "@call-calendar/sdk";

client.setConfig({ baseUrl: import.meta.env.VITE_API_URL ?? "/api" });

export type { MeetingType, Slot };

export async function fetchMeetingTypes(): Promise<MeetingType[]> {
  const { data } = await listMeetingTypes({ throwOnError: true });
  return data;
}

export async function fetchSlots(meetingTypeId: string, date: string): Promise<Slot[]> {
  const { data } = await listMeetingTypeSlots({
    path: { id: meetingTypeId },
    query: { date },
    throwOnError: true,
  });
  return data;
}
