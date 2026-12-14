"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import ImportModal from "../../components/ImportModal";
import UploadPanel from "../../components/UploadPanel";
import { useEvent, useGuests } from "@/hooks/useEvents";
import { useGuestUploads } from "@/hooks/useGuestUploads";
import { display } from "../../fonts";

const months = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

const PAGE_SIZE = 20;

const rsvpBadge = {
  CONFIRMED: { text: "Confirmado", variant: "default" },
  PENDING: { text: "Pendiente", variant: "secondary" },
  DECLINED: { text: "Rechazado", variant: "destructive" },
} as const;

function formatDate(iso: string) {
  const [year, month, day] = iso.split("-");
  return `${Number(day)} de ${months[Number(month) - 1]} de ${year}`;
}

export default function EventDetail({ eventId }: { eventId: string }) {
  const eventQuery = useEvent(eventId);
  const [page, setPage] = useState(1);
  const guestsQuery = useGuests(eventId, page, PAGE_SIZE);
  const uploads = useGuestUploads(eventQuery.data?.event_code ?? "", () => {
    setPage(1); // los recién importados salen en la primera página
    guestsQuery.refetch();
  });

  if (eventQuery.loading) {
    return <p className="p-10 text-muted-foreground">Cargando…</p>;
  }
  if (eventQuery.error || !eventQuery.data) {
    return <p className="p-10">No se encontró el evento.</p>;
  }

  const event = eventQuery.data;
  const guests = guestsQuery.data?.results ?? [];
  const total = guestsQuery.data?.count ?? 0;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 pb-32 md:p-10 md:pb-32">
      <Button asChild variant="ghost" className="-ml-3">
        <Link href="/">
          <ArrowLeft /> Todos los eventos
        </Link>
      </Button>

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className={`${display.className} text-4xl font-bold tracking-tight`}>{event.name}</h1>
          <p className="mt-2 text-muted-foreground">
            {formatDate(event.start_date)} en {event.venue}
          </p>
        </div>
        <ImportModal eventName={event.name} onUpload={uploads.upload} />
      </header>

      {guestsQuery.loading ? (
        <div className="flex justify-center py-10">
          <Spinner className="size-6" />
        </div>
      ) : guestsQuery.error ? (
        <p className="py-10 text-center text-destructive">{guestsQuery.error}</p>
      ) : guests.length === 0 ? (
        <p className="py-10 text-center text-muted-foreground">
          Este evento no tiene invitados. Usa “Importar invitados” para agregarlos.
        </p>
      ) : (
        <ul className="grid gap-5 md:grid-cols-2">
          {guests.map((guest) => {
            const rsvp = rsvpBadge[guest.rsvp_status as keyof typeof rsvpBadge] ?? rsvpBadge.PENDING;
            return (
              <li key={guest.id}>
                <Card className="h-full flex-row gap-0 overflow-hidden py-0">
                  <div className={`${display.className} flex w-28 shrink-0 flex-col items-center justify-center border-r-2 border-dashed border-white/50 bg-violet-950 py-6 text-white`}>
                    <span className="text-5xl font-bold leading-none">{guest.party_size}</span>
                    <span className="mt-2 text-sm text-amber-300">{guest.party_size === 1 ? "asiento" : "asientos"}</span>
                  </div>
                  <div className="flex-1 space-y-4 p-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h2 className={`${display.className} text-xl font-semibold leading-tight`}>{guest.guest_name}</h2>
                        <p className="mt-1 text-sm text-muted-foreground">{guest.label ?? "Sin etiqueta"}</p>
                      </div>
                      <Badge variant={rsvp.variant}>{rsvp.text}</Badge>
                    </div>
                    <dl className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <dt className="text-muted-foreground">Código de invitado</dt>
                        <dd className="font-medium">{guest.code}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Boletos</dt>
                        <dd className="font-medium">
                          {guest.tickets.length === 0
                            ? "Sin boletos"
                            : `${guest.tickets.length} (${guest.party_size} ${guest.party_size === 1 ? "asiento" : "asientos"})`}
                        </dd>
                      </div>
                    </dl>
                    {guest.tickets.length > 0 && (
                      <>
                        <p className="text-sm text-muted-foreground">Código de boleto</p>
                        <ul className="space-y-1 text-sm">
                          {guest.tickets.map((ticket) => (
                            <li key={ticket.ticket_id} className="flex justify-between gap-2">
                              <span className="font-mono">{ticket.ticket_code}</span>
                              <span className="text-muted-foreground">
                                {ticket.ticket_status === "PENDING" ? "Pendiente" : ticket.ticket_status}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      {totalPages > 1 && (
        <nav aria-label="Paginación de invitados" className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            Página {page} de {totalPages} · {total} invitados
          </p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setPage(page - 1)} disabled={page <= 1}>
              <ChevronLeft /> Anterior
            </Button>
            <Button variant="outline" onClick={() => setPage(page + 1)} disabled={page >= totalPages}>
              Siguiente <ChevronRight />
            </Button>
          </div>
        </nav>
      )}

      <UploadPanel uploads={uploads.items} />
    </main>
  );
}