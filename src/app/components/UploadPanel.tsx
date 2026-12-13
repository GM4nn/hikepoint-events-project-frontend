"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, CircleAlert, CircleCheck, TriangleAlert, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Spinner } from "@/components/ui/spinner";
import type { GuestUploadItem } from "@/hooks/useGuestUploads";

const icons = {
  processing: <Spinner className="size-5 text-violet-700" />,
  success: <CircleCheck className="size-5 text-emerald-600" />,
  warning: <TriangleAlert className="size-5 text-amber-600" />,
  error: <CircleAlert className="size-5 text-rose-600" />,
};

export default function UploadPanel({ uploads }: { uploads: GuestUploadItem[] }) {
  const [minimized, setMinimized] = useState(false);
  const [closedAtCount, setClosedAtCount] = useState<number | null>(null);

  if (uploads.length === 0) return null;
  if (closedAtCount === uploads.length) return null;

  const active = uploads.filter((u) => u.status === "processing").length;

  return (
    <aside aria-label="Cargas de archivos" className="fixed inset-x-4 bottom-4 z-40 sm:left-auto sm:w-80">
      <Card className="gap-0 overflow-hidden py-0 shadow-xl">
        <header className="flex items-center justify-between bg-violet-950 py-2 pr-2 pl-4 text-white">
          <p className="text-sm font-medium">
            {active > 0 ? `Cargando ${active} ${active === 1 ? "archivo" : "archivos"}` : "Cargas terminadas"}
          </p>
          <div className="flex">
            <Button
              variant="ghost"
              size="icon"
              className="size-8 hover:bg-white/10 hover:text-white"
              onClick={() => setMinimized(!minimized)}
              aria-label={minimized ? "Expandir" : "Minimizar"}
              aria-expanded={!minimized}
            >
              {minimized ? <ChevronUp /> : <ChevronDown />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-8 hover:bg-white/10 hover:text-white"
              onClick={() => setClosedAtCount(uploads.length)}
              aria-label="Cerrar"
            >
              <X />
            </Button>
          </div>
        </header>

        {!minimized && (
          <ul className="max-h-72 divide-y overflow-y-auto">
            {uploads.map((u) => (
              <li key={u.id} className="space-y-2 px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{u.file}</p>
                    <p className="text-xs text-muted-foreground">{u.summary}</p>
                  </div>
                  {icons[u.status]}
                </div>

                {u.status === "processing" && (
                  <div className="flex items-center gap-2">
                    <Progress value={u.progress} className="h-1.5" aria-label={`Progreso de ${u.file}`} />
                    <span className="w-9 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
                      {u.progress}%
                    </span>
                  </div>
                )}

                {u.errors.length > 0 && (
                  <details className="text-xs">
                    <summary className="cursor-pointer font-medium">Ver detalle</summary>
                    <ul className="mt-1 list-disc space-y-1 pl-4 text-muted-foreground">
                      {u.errors.map((error) => (
                        <li key={error}>{error}</li>
                      ))}
                    </ul>
                  </details>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </aside>
  );
}
