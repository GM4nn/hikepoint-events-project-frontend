export type Page<T> = {
    count: number;
    next: string | null;
    previous: string | null;
    results: T[];
  };
  
  export type Event = {
    id: string;
    name: string;
    subtitle: string | null;
    type: string;
    status: string;
    start_date: string;
    start_time: string;
    end_date: string;
    end_time: string;
    venue: string;
    city: string;
    guests: number | null;
    event_code: string;
    dress_code: string;
    cover_image: string;
    accent_color: string;
    is_active: boolean;
  };
  
  export type Guest = {
    id: string;
    guest_name: string;
    label: string | null;
    is_graduate: boolean | null;
    party_size: number;
    code: string;
    rsvp_status: string;
    event: string;
  };
  
  const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

  async function getJson<T>(path: string): Promise<T> {
    const url = `${API_URL}${path}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Error ${response.status} en ${url}`);
    }
    return response.json() as Promise<T>;
  }
  
  export function getEvents(page = 1, pageSize = 20) {
    return getJson<Page<Event>>(`/api/events/?page=${page}&page_size=${pageSize}`);
  }
  
  export function getEvent(id: string) {
    return getJson<Event>(`/api/events/${id}/`);
  }
  
  export function getGuests(eventId: string, page = 1, pageSize = 20) {
    return getJson<Page<Guest>>(
      `/api/events/${eventId}/guests/?page=${page}&page_size=${pageSize}`,
    );
  }
  
  export function getGuest(eventId: string, guestId: string) {
    return getJson<Guest>(`/api/events/${eventId}/guests/${guestId}`);
  }