"use client";

import { useState } from "react";
import { Download, FileSpreadsheet, Upload } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogClose, DialogContent, DialogDescription,
  DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";

interface ImportModalProps {
  eventName: string;
  onUpload: (file: File) => void;
}

const required = ["guest_name", "party_size", "code"];
const optional = ["label", "is_graduate", "rsvp_status", "ticket_status", "sale_price"];
const MAX_SIZE = 5 * 1024 * 1024;

export default function ImportModal({ eventName, onUpload }: ImportModalProps) {
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");

  function reset() {
    setFile(null);
    setError("");
  }

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) reset();
  }

  function handleFile(selected: File | null) {
    if (!selected) {
      setFile(null);
      return;
    }

    if (!/\.(csv|xlsx)$/i.test(selected.name)) {
      setFile(null);
      setError("Solo se aceptan archivos .csv o .xlsx.");
      return;
    }

    if (selected.size > MAX_SIZE) {
      setFile(null);
      setError("El archivo supera el límite de 5 MB.");
      return;
    }
    setFile(selected);
    setError("");
  }

  function handleSubmit() {
    if (!file) return;
    onUpload(file);
    handleOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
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
          <p className="break-all font-medium">{file?.name || "Arrastra tu archivo o haz clic"}</p>
          <p className="text-sm text-muted-foreground">CSV o XLSX, máximo 5 MB</p>
          <input
            type="file"
            accept=".csv,.xlsx"
            aria-label="Archivo de invitados"
            className="absolute inset-0 cursor-pointer opacity-0"
            onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
          />
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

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
          <Button asChild variant="link" className="h-auto px-0 has-[>svg]:px-0">
            <a href="/backend/api/files/template/" download>
              <Download /> Descargar plantilla
            </a>
          </Button>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancelar</Button>
          </DialogClose>
          <Button onClick={handleSubmit} disabled={!file}>
            Cargar archivo
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
