import Link from "next/link";
import { Briefcase, Crown, GraduationCap, Heart } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { events, guests } from "./data";
import { display } from "./fonts";

const covers = [
  { Icon: GraduationCap, color: "bg-sky-100 text-sky-900" },
  { Icon: Heart, color: "bg-rose-100 text-rose-900" },
  { Icon: Briefcase, color: "bg-emerald-100 text-emerald-900" },
  { Icon: Crown, color: "bg-amber-100 text-amber-900" },
];

export default function EventsPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-8 p-4 md:p-10">
      <header>
        <h1 className={`${display.className} text-4xl font-bold tracking-tight`}>Tus eventos</h1>
        <p className="mt-2 text-muted-foreground">Elige un evento para ver e importar sus invitados.</p>
      </header>

      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {events.map((event, index) => {
          const { Icon, color } = covers[index % covers.length];
          const total = guests.filter((g) => g.eventId === event.id).length;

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
                    <p className="text-sm">
                      {event.day} de {event.month} de {event.year}
                    </p>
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