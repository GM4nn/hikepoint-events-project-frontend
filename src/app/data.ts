// Datos de ejemplo: se reemplazan por la API
export const events = [
  { id: "1", name: "Graduación de Ingeniería", day: "18", month: "diciembre", year: "2026", venue: "Auditorio Central" },
  { id: "2", name: "Boda de Ana y Luis", day: "23", month: "enero", year: "2027", venue: "Hacienda San Gabriel" },
  { id: "3", name: "Cena anual de la empresa", day: "12", month: "febrero", year: "2027", venue: "Salón Reforma" },
  { id: "4", name: "XV años de Valeria", day: "6", month: "marzo", year: "2027", venue: "Jardín Las Palmas" },
];

export type Rsvp = "CONFIRMED" | "PENDING" | "DECLINED";

export interface Guest {
  id: string;
  eventId: string;
  name: string;
  label: string;
  partySize: number;
  code: string;
  rsvp: Rsvp;
  tickets: number;
  seats: number;
}

export const guests: Guest[] = [
  { id: "1", eventId: "1", name: "María López", label: "Familia", partySize: 4, code: "HK-A1B2", rsvp: "CONFIRMED", tickets: 1, seats: 4 },
  { id: "2", eventId: "1", name: "Carlos Pérez", label: "Amigos", partySize: 2, code: "HK-C3D4", rsvp: "PENDING", tickets: 1, seats: 2 },
  { id: "3", eventId: "2", name: "Sofía Ramírez", label: "VIP", partySize: 1, code: "HK-E5F6", rsvp: "DECLINED", tickets: 1, seats: 1 },
  { id: "4", eventId: "2", name: "Jorge Hernández", label: "Familia", partySize: 3, code: "HK-G7H8", rsvp: "CONFIRMED", tickets: 1, seats: 3 },
  { id: "5", eventId: "3", name: "Lucía Torres", label: "Equipo", partySize: 2, code: "HK-J9K1", rsvp: "PENDING", tickets: 1, seats: 2 },
];