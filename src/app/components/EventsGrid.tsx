"use client";

import Link from "next/link";
import { Briefcase, Crown, GraduationCap, Heart, type LucideIcon } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { useEvents } from "@/hooks/useEvents";
import { display } from "../fonts";

const months = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

const covers: Record<string, { Icon: LucideIcon; color: string }> = {
  GRADUATION: { Icon: GraduationCap, color: "bg-sky-100 text-sky-900" },
  WEDDING: { Icon: Heart, color: "bg-rose-100 text-rose-900" },
  CORPORATE: { Icon: Briefcase, color: "bg-emerald-100 text-emerald-900" },
  XV: { Icon: Crown, color: "bg-amber-100 text-amber-900" },
};

const fallback = [
  covers.GRADUATION,
  covers.WEDDING,
  covers.CORPORATE,
  covers.XV,
];

function formatDate(iso: string) {
  const [year, month, day] = iso.split("-");
  return `${Number(day)} de ${months[Number(month) - 1]} de ${year}`;
}

export default function EventsGrid() {
  const { data, error, loading } = useEvents();

  if (loading) return <p className="p-10 text-muted-foreground">Cargando eventos…</p>;
  if (error) return <p className="p-10 text-destructive">{error}</p>;

  const events = data?.results ?? [];

  return (
    <main className="mx-auto max-w-5xl space-y-8 p-4 md:p-10">
      <header>
        <h1 className={`${display.className} text-4xl font-bold tracking-tight`}>Tus eventos</h1>
        <p className="mt-2 text-muted-foreground">Elige un evento para ver e importar sus invitados.</p>
      </header>

      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {events.map((event, index) => {
          const { Icon, color } = covers[event.type] ?? fallback[index % fallback.length];
          const total = event.total_guests ?? 0;

          return (
            <li key={event.id}>
              <Link
                href={`/events/${event.id}`}
                className="group block h-full rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-700"
              >
                <Card className="h-full gap-0 overflow-hidden py-0 text-center transition-transform group-hover:-translate-y-1 motion-reduce:transform-none">
                  <div className={`flex h-36 items-center justify-center ${color}`}>
                    <Icon className="size-14" strokeWidth={1.25} aria-hidden />
                  </div>
                  <CardContent className="flex-1 space-y-2 p-5">
                    <h2 className={`${display.className} text-xl font-semibold leading-tight`}>{event.name}</h2>
                    <p className="text-sm">{formatDate(event.start_date)}</p>
                    <p className="text-sm text-muted-foreground">{event.venue}</p>
                  </CardContent>
                  <CardFooter className="justify-center border-t py-3 text-sm text-muted-foreground">
                    {total === 0 ? "Sin invitados todavía" : `${total} ${total === 1 ? "invitado" : "invitados"}`}
                  </CardFooter>
                </Card>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
