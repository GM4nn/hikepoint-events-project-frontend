import { CircleAlert, CircleCheck, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Spinner } from "@/components/ui/spinner";

const imports = [
  { id: "4", file: "invitados_mesa_8.xlsx", time: "Hoy, 21:40", status: "processing", progress: 60, created: 0, skipped: 0, errors: [] },
  { id: "3", file: "familia.csv", time: "Hoy, 21:12", status: "warning", progress: 100, created: 23, skipped: 2, errors: ["Fila 4: nombre duplicado en este evento.", "Fila 9: party_size debe ser mayor o igual a 1."] },
  { id: "2", file: "amigos.xlsx", time: "Ayer, 18:05", status: "success", progress: 100, created: 25, skipped: 0, errors: [] },
  { id: "1", file: "lista_vieja.csv", time: "Ayer, 17:50", status: "error", progress: 100, created: 0, skipped: 0, errors: ["Falta el encabezado guest_name."] },
] as const;

const states = {
  processing: { text: "Procesando", icon: <Spinner />, color: "bg-violet-100 text-violet-900" },
  success: { text: "Completada", icon: <CircleCheck />, color: "bg-emerald-100 text-emerald-900" },
  warning: { text: "Con advertencias", icon: <TriangleAlert />, color: "bg-amber-100 text-amber-900" },
  error: { text: "Fallida", icon: <CircleAlert />, color: "bg-rose-100 text-rose-900" },
};

export default function ImportList() {
  return (
    <ul className="space-y-3">
      {imports.map((item) => {
        const state = states[item.status];

        return (
          <li key={item.id}>
            <Card className="py-4">
              <CardContent className="space-y-3 px-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="break-all font-medium">{item.file}</p>
                    <p className="text-sm text-muted-foreground">{item.time}</p>
                  </div>
                  <Badge className={state.color}>
                    {state.icon} {state.text}
                  </Badge>
                </div>

                {item.status === "processing" && (
                  <div className="space-y-1">
                    <Progress value={item.progress} aria-label={`Progreso de ${item.file}`} />
                    <p className="text-sm text-muted-foreground">{item.progress}% procesado</p>
                  </div>
                )}

                {(item.status === "success" || item.status === "warning") && (
                  <p className="text-sm">
                    Creados: {item.created}. Omitidos: {item.skipped}.
                  </p>
                )}

                {item.errors.length > 0 && (
                  <details className="text-sm">
                    <summary className="cursor-pointer font-medium">Ver detalle</summary>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
                      {item.errors.map((error) => (
                        <li key={error}>{error}</li>
                      ))}
                    </ul>
                  </details>
                )}
              </CardContent>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}