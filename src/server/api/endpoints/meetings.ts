// Meetings (Events) Endpoints

import { getMeetings, getMeeting, getSessions } from "../client";
import { validateMeetings, validateSessions } from "../validation/openf1";
import type { Meeting, Session } from "../validation/openf1";
import type { FetchOptions } from "../client";

function withRateLimit(options?: FetchOptions): FetchOptions {
  return { ...options, allowRateLimit: true, allow404: true, retries: options?.retries ?? 3 };
}

export type { Meeting, Session };

export interface MeetingWithSessions extends Meeting {
  sessions: Session[];
}

export async function fetchMeetings(year?: number, options?: FetchOptions): Promise<Meeting[]> {
  const data = await getMeetings({ year, cache: "force-cache", next: { revalidate: 3600, tags: ["meetings"] }, ...withRateLimit(options) });
  return validateMeetings(data);
}

export async function fetchMeeting(meetingKey: number, options?: FetchOptions): Promise<MeetingWithSessions | null> {
  const meeting = await getMeeting(meetingKey, { cache: "force-cache", next: { revalidate: 3600, tags: [`meeting-${meetingKey}`] }, ...withRateLimit(options) });
  if (!meeting) return null;

  const sessions = await getSessions({ meetingKey, cache: "force-cache", next: { revalidate: 3600, tags: [`meeting-${meetingKey}-sessions`] }, ...withRateLimit(options) });
  const validatedSessions = validateSessions(sessions);

  return { ...meeting, sessions: validatedSessions };
}

export async function fetchSessionsByMeeting(meetingKey: number, options?: FetchOptions): Promise<Session[]> {
  const data = await getSessions({ meetingKey, cache: "force-cache", next: { revalidate: 3600, tags: [`meeting-${meetingKey}-sessions`] }, ...withRateLimit(options) });
  return validateSessions(data);
}

export async function fetchSessionsByYear(year: number, options?: FetchOptions): Promise<Session[]> {
  const data = await getSessions({ year, cache: "force-cache", next: { revalidate: 3600, tags: [`sessions-${year}`] }, ...withRateLimit(options) });
  return validateSessions(data);
}

export async function fetchSessionsByType(year: number, sessionType: string, options?: FetchOptions): Promise<Session[]> {
  const data = await getSessions({ year, sessionType, cache: "force-cache", next: { revalidate: 3600, tags: [`sessions-${year}-${sessionType}`] }, ...withRateLimit(options) });
  return validateSessions(data);
}