"use client";

import { useState } from "react";
import { CircleAlert, CircleCheck, Download, FileSpreadsheet, TriangleAlert, Upload } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogClose, DialogContent, DialogDescription,
  DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";

export type ImportStatus = "idle" | "processing" | "success" | "warning" | "error";

interface ImportModalProps {
  eventName: string;
  status: ImportStatus;
}

const required = ["guest_name", "party_size"];
const optional = ["label", "is_graduate", "rsvp_status", "ticket_status", "sale_price"];

export default function ImportModal({ eventName, status }: ImportModalProps) {
  const [fileName, setFileName] = useState("");

  return (
    <Dialog onOpenChange={(open) => !open && setFileName("")}>
      <DialogTrigger asChild>
        <Button>
          <Upload /> Importar invitados
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Importar invitados</DialogTitle>
          <DialogDescription>Se agregarán a {eventName}</DialogDescription>
        </DialogHeader>

        {/* El input transparente cubre la zona: permite clic y arrastrar */}
        <div className="relative flex flex-col items-center gap-2 rounded-xl border-2 border-dashed p-8 text-center transition-colors focus-within:border-violet-700 hover:border-violet-700 hover:bg-violet-50">
          <FileSpreadsheet className="size-10 text-violet-900" strokeWidth={1.25} aria-hidden />
          <p className="break-all font-medium">{fileName || "Arrastra tu archivo o haz clic"}</p>
          <p className="text-sm text-muted-foreground">CSV o XLSX, máximo 5 MB</p>
          <input
            type="file"
            accept=".csv,.xlsx"
            aria-label="Archivo de invitados"
            className="absolute inset-0 cursor-pointer opacity-0"
            onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")}
          />
        </div>

        {status === "processing" && (
          <Alert>
            <Spinner />
            <AlertTitle>Procesando archivo…</AlertTitle>
          </Alert>
        )}
        {status === "success" && (
          <Alert>
            <CircleCheck />
            <AlertTitle>Importación completada</AlertTitle>
            <AlertDescription>25 invitados y 25 boletos creados.</AlertDescription>
          </Alert>
        )}
        {status === "warning" && (
          <Alert>
            <TriangleAlert />
            <AlertTitle>Importación parcial: 23 creados, 2 omitidos</AlertTitle>
            <AlertDescription>
              <ul className="list-disc pl-4">
                <li>Fila 4: nombre duplicado en este evento.</li>
                <li>Fila 9: party_size debe ser mayor o igual a 1.</li>
              </ul>
            </AlertDescription>
          </Alert>
        )}
        {status === "error" && (
          <Alert variant="destructive">
            <CircleAlert />
            <AlertTitle>No se pudo importar</AlertTitle>
            <AlertDescription>Falta el encabezado guest_name.</AlertDescription>
          </Alert>
        )}

        <div className="space-y-2">
          <p className="text-sm font-medium">Columnas del archivo</p>
          <div className="flex flex-wrap gap-1.5">
            {required.map((c) => (
              <Badge key={c}>{c}</Badge>
            ))}
            {optional.map((c) => (
              <Badge key={c} variant="outline">{c}</Badge>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">Las de color oscuro son obligatorias.</p>
          <Button variant="link" className="h-auto px-0 has-[>svg]:px-0">
            <Download /> Descargar plantilla
          </Button>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancelar</Button>
          </DialogClose>
          <Button disabled={status === "processing"}>Cargar archivo</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}