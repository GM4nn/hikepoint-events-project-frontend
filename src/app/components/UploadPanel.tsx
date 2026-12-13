"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, CircleAlert, CircleCheck, TriangleAlert, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Spinner } from "@/components/ui/spinner";

// Datos de ejemplo: se reemplazan por el estado que devuelve la API
const uploads = [
  { id: "3", file: "mesa_8.xlsx", status: "processing", progress: 60, summary: "Procesando, 60%", errors: [] },
  { id: "2", file: "familia.csv", status: "warning", progress: 100, summary: "23 creados, 2 omitidos", errors: ["Fila 4: nombre duplicado en este evento.", "Fila 9: party_size debe ser mayor o igual a 1."] },
  { id: "1", file: "amigos.xlsx", status: "success", progress: 100, summary: "25 invitados creados", errors: [] },
  { id: "0", file: "lista_vieja.csv", status: "error", progress: 100, summary: "No se pudo importar", errors: ["Falta el encabezado guest_name."] },
] as const;

const icons = {
  processing: <Spinner className="size-5 text-violet-700" />,
  success: <CircleCheck className="size-5 text-emerald-600" />,
  warning: <TriangleAlert className="size-5 text-amber-600" />,
  error: <CircleAlert className="size-5 text-rose-600" />,
};

export default function UploadPanel() {
  const [minimized, setMinimized] = useState(false);
  const [closed, setClosed] = useState(false);
  const active = uploads.filter((u) => u.status === "processing").length;

  if (closed) return null;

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
              onClick={() => setClosed(true)}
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
                  <Progress value={u.progress} className="h-1" aria-label={`Progreso de ${u.file}`} />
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