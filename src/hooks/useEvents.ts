"use client";

import { getEvent, getEvents, getGuest, getGuests } from "@/lib/api";
import { useQuery } from "./useQuery";

export function useEvents(page = 1, pageSize = 20) {
  return useQuery(`events:${page}:${pageSize}`, () => getEvents(page, pageSize));
}

export function useEvent(id: string) {
  return useQuery(`event:${id}`, () => getEvent(id));
}

export function useGuests(eventId: string, page = 1, pageSize = 20) {
  return useQuery(`guests:${eventId}:${page}:${pageSize}`, () =>
    getGuests(eventId, page, pageSize),
  );
}

export function useGuest(eventId: string, guestId: string) {
  return useQuery(`guest:${eventId}:${guestId}`, () => getGuest(eventId, guestId));
}