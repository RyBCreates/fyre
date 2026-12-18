import type { RunEvent } from "./RunEvent";

export type Attendee = {
  userId: string;
  displayName: string;
};

export type RunDetails = {
  event: RunEvent;
  attendees: Attendee[];
};
