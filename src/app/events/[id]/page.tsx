import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import ImportModal from "../../components/ImportModal";
import UploadPanel from "../../components/UploadPanel";
import { events, guests } from "../../data";
import { display } from "../../fonts";

const rsvpBadge = {
  CONFIRMED: { text: "Confirmado", variant: "default" },
  PENDING: { text: "Pendiente", variant: "secondary" },
  DECLINED: { text: "Rechazado", variant: "destructive" },
} as const;

export default async function EventGuestsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = events.find((e) => e.id === id);
  if (!event) notFound();

  const list = guests.filter((g) => g.eventId === id);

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
            {event.day} de {event.month} de {event.year} en {event.venue}
          </p>
        </div>
        <ImportModal
          eventName={event.name}
          status="idle" // "processing" | "success" | "warning" | "error"
        />
      </header>

      {list.length === 0 ? (
        <p className="py-10 text-center text-muted-foreground">
          Este evento no tiene invitados. Usa “Importar invitados” para agregarlos.
        </p>
      ) : (
        <ul className="grid gap-5 md:grid-cols-2">
          {list.map((g) => (
            <li key={g.id}>
              <Card className="h-full flex-row gap-0 overflow-hidden py-0">
                <div className={`${display.className} flex w-28 shrink-0 flex-col items-center justify-center border-r-2 border-dashed border-white/50 bg-violet-950 py-6 text-white`}>
                  <span className="text-5xl font-bold leading-none">{g.seats}</span>
                  <span className="mt-2 text-sm text-amber-300">{g.seats === 1 ? "asiento" : "asientos"}</span>
                </div>
                <div className="flex-1 space-y-4 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className={`${display.className} text-xl font-semibold leading-tight`}>{g.name}</h2>
                      <p className="mt-1 text-sm text-muted-foreground">{g.label}</p>
                    </div>
                    <Badge variant={rsvpBadge[g.rsvp].variant}>{rsvpBadge[g.rsvp].text}</Badge>
                  </div>
                  <dl className="grid grid-cols-3 gap-2 text-sm">
                    <div>
                      <dt className="text-muted-foreground">Código</dt>
                      <dd className="font-medium">{g.code}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Grupo</dt>
                      <dd className="font-medium">{g.partySize}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Boletos</dt>
                      <dd className="font-medium">{g.tickets}</dd>
                    </div>
                  </dl>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <UploadPanel />
    </main>
  );
}