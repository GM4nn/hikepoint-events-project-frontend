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
    total_guests: number;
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
    tickets: Ticket[];
  };

  export type Ticket = {
    ticket_id: string;
    ticket_code: string;
    ticket_status: string;
    number_of_seats: number;
    sale_price: string | null;
  };
  
  const API_URL = "/backend";
  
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

  export type GuestUploadCreated = {
    task_id: string;
    filename: string;
    status: string;
  };

  export type GuestUploadRowError = {
    row: number;
    name: string;
    reason: string;
  };

  export type GuestUploadStatus = {
    job_id: string;
    status: "PENDING" | "PROCESSING" | "COMPLETED";
    completed_batches: number;
    total_batches: number;
    processed_rows: number;
    created_rows: number;
    errors: GuestUploadRowError[];
  };

  async function readError(response: Response): Promise<string> {
    try {
      const data: unknown = await response.json();
      if (data && typeof data === "object") {
        const record = data as Record<string, unknown>;
        if (typeof record.error === "string") return record.error;
        const first = Object.values(record)[0];
        if (Array.isArray(first) && typeof first[0] === "string") return first[0];
        if (typeof first === "string") return first;
      }
    } catch {
      // La respuesta no era JSON
    }
    return `Error ${response.status}`;
  }

  export async function uploadGuests(
    eventCode: string,
    file: File,
  ): Promise<GuestUploadCreated> {
    const body = new FormData();
    body.append("file", file);
    body.append("event_code", eventCode);

    const response = await fetch(`${API_URL}/api/guests/`, {
      method: "POST",
      body,
    });
    if (!response.ok) {
      throw new Error(await readError(response));
    }
    return response.json() as Promise<GuestUploadCreated>;
  }

  export function getGuestUploadStatus(jobId: string) {
    return getJson<GuestUploadStatus>(`/api/guests/status/${jobId}/`);
  }