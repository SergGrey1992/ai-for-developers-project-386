export type MeetingInterval = {
  startAt: string;
  endAt: string;
};

export type MeetingsStore = {
  list: () => MeetingInterval[];
};

export function createMeetingsStore(): MeetingsStore {
  const meetings: MeetingInterval[] = [];
  return {
    list() {
      return [...meetings];
    },
  };
}
